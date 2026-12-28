# Architecture

```mermaid
flowchart LR
  U[Guest / Front desk] --> CDN[Vercel CDN<br/>React + Vite]
  U -->|/api| API[Vercel Function<br/>Express]
  API --> DB[(PostgreSQL<br/>data, images, job queue)]
  API -->|queued jobs| MAIL[Resend email - optional]
  GH[GitHub push] --> CI[GitHub Actions<br/>tests + build]
  GH --> CDN
```

## Weakest part and how to scale it
**Images are stored inside PostgreSQL.** It needs no extra secrets, but it bloats the database, backups and function bandwidth.
1. Move files to object storage (Vercel Blob or S3) and keep only the URL in `hotels`.
2. Let the browser upload directly using a short-lived signed URL, and resize to several widths.

Next limits, in order:
- **Database connections:** serverless instances each open a pool; use the provider's pooled connection string.
- **Job queue:** jobs run after the request that created them. Add a scheduled worker or a managed queue so retries never wait for new traffic.
- **Search and dashboard:** add read replicas, and pre-compute nightly occupancy into a summary table.
