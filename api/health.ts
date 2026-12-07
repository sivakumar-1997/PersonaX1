interface ServerlessRequest {
  method?: string;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (payload: unknown) => void;
}

export default function handler(
  _req: ServerlessRequest,
  res: ServerlessResponse
) {
  res.status(200).json({ ok: true });
}
