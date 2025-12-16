export class IdempotencyRecord {
  key: string;
  responseBody: string;
  statusCode: number;
  createdAt: Date;

  constructor(partial: Partial<IdempotencyRecord>) {
    Object.assign(this, partial);
  }
}
