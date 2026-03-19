import { handleHistoryListRequest } from "@/app/api/history/handler";

export async function GET() {
  return handleHistoryListRequest();
}
