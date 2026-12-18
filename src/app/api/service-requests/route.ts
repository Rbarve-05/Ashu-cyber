import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_FILES = 5;
const extensions: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
};

export async function POST(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({ error: "Request service is not configured yet. Please contact the shop." }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form submission." }, { status: 400 });
  }

  const serviceSlug = String(form.get("serviceSlug") || "").trim();
  const customerName = String(form.get("customerName") || "").trim();
  const customerPhone = String(form.get("customerPhone") || "").trim();
  const customerEmail = String(form.get("customerEmail") || "").trim();
  const customerMessage = String(form.get("customerMessage") || "").trim();
  const paymentPreference = String(form.get("paymentPreference") || "pay_at_shop");
  const files = form.getAll("documents").filter((item): item is File => item instanceof File && item.size > 0);

  if (!serviceSlug || customerName.length < 2 || customerName.length > 100) {
    return NextResponse.json({ error: "Please enter your name and select a service." }, { status: 400 });
  }
  if (!/^[0-9+() -]{8,20}$/.test(customerPhone)) {
    return NextResponse.json({ error: "Please enter a valid mobile number." }, { status: 400 });
  }
  if (customerEmail && (customerEmail.length > 254 || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(customerEmail))) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (customerMessage.length > 1500 || !["online", "pay_at_shop", "upi_at_shop"].includes(paymentPreference)) {
    return NextResponse.json({ error: "Please check your form details." }, { status: 400 });
  }
  if (files.length > MAX_FILES || files.some(file => file.size > MAX_FILE_SIZE || !Object.prototype.hasOwnProperty.call(extensions, file.type))) {
    return NextResponse.json({ error: "Upload up to 5 PDF, JPG or PNG files, each no larger than 10 MB." }, { status: 400 });
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: service, error: serviceError } = await supabase
    .from("services").select("id").eq("slug", serviceSlug).eq("is_active", true).maybeSingle();
  if (serviceError) {
    console.error("Service lookup failed:", {
      message: serviceError.message,
      code: serviceError.code,
      details: serviceError.details,
      hint: serviceError.hint,
      serviceSlug,
    });
    return NextResponse.json({ error: "We couldn't verify this service right now. Please try again shortly." }, { status: 500 });
  }
  if (!service) {
    console.error("Service not found for submitted slug:", serviceSlug);
    return NextResponse.json({ error: "This service is currently unavailable. Please contact the shop." }, { status: 404 });
  }

  const { data: created, error: insertError } = await supabase
    .from("service_requests")
    .insert({
      service_id: service.id,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail || null,
      customer_message: customerMessage || null,
      payment_preference: paymentPreference,
      status: "submitted",
      user_id: null,
    })
    .select("id, reference_id")
    .single();

  if (insertError || !created) {
    console.error("Request insert failed:", insertError?.message);
    return NextResponse.json({ error: "We couldn't save your request. Please try again." }, { status: 500 });
  }

  const uploadedPaths: string[] = [];
  try {
    for (const file of files) {
      const storagePath = "guest/" + created.id + "/" + randomUUID() + "." + extensions[file.type];
      const bytes = Buffer.from(await file.arrayBuffer());
      const { error: uploadError } = await supabase.storage
        .from("request-documents").upload(storagePath, bytes, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;
      uploadedPaths.push(storagePath);

      const { error: metadataError } = await supabase.from("request_documents").insert({
        request_id: created.id,
        uploaded_by: null,
        storage_path: storagePath,
        original_filename: file.name.slice(0, 255),
        mime_type: file.type,
        size_bytes: file.size,
      });
      if (metadataError) throw metadataError;
    }
  } catch (error) {
    if (uploadedPaths.length) await supabase.storage.from("request-documents").remove(uploadedPaths);
    await supabase.from("service_requests").delete().eq("id", created.id);
    console.error("Document upload failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "A document could not be uploaded. Please try again or submit without attachments." }, { status: 500 });
  }

  return NextResponse.json({ referenceId: created.reference_id }, { status: 201 });
}
