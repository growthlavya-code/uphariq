import { NextResponse } from "next/server";
import { checkIndiaPinServiceability } from "@/lib/commerce";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const pincode = url.searchParams.get("pincode") || "";
  const result = checkIndiaPinServiceability(pincode);
  return NextResponse.json(result);
}
