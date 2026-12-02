import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export async function GET(){return NextResponse.json({configured:false,letters:[]},{headers:{"Cache-Control":"no-store"}});}
