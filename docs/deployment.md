# Put it online

This setup uses free plans. The repository already holds the settings for Render (`render.yaml`) and Vercel
(`frontend/vercel.json`).

```mermaid
flowchart LR
    Visitor([Visitor]) --> Vercel["Vercel<br>frontend"]
    Visitor <-- "API and live events" --> Render["Render<br>backend"]
    Render --> Atlas[("MongoDB Atlas")]
    Render --> Cloudinary["Cloudinary<br>photos"]
```

1. **MongoDB Atlas:** create a free cluster and a database user. Under Network Access, allow access from anywhere
   (`0.0.0.0/0`). Copy the connection string and add `/proxima` before the `?`, so the data has its own database.
2. **Cloudinary:** create an account and copy the `CLOUDINARY_URL` value from the API Keys page.
3. **Render:** choose New > Blueprint and pick this repository. It asks for `MONGO_URI`, `CLOUDINARY_URL` and
   `CLIENT_URL`. Use `http://localhost:5173` for the last one until step 5.
4. **Vercel:** import this repository with Root Directory `frontend`, and set `VITE_API_URL` to the Render address
   followed by `/api`.
5. **Render again:** change `CLIENT_URL` to the Vercel address. Logging in does not work until this is done.
6. **Demo data:** put the Atlas address in `MONGO_URI` in your own `backend/.env` and run `npm run seed` in `backend`.

Never commit the connection string or the Cloudinary address. They belong in Render and in your own `.env`.

## Good to know

- The free Render plan sleeps after 15 minutes without visitors and takes about a minute to wake up.
  Open the site shortly before you show it to someone.
- It also deletes local files when it restarts, which is why photos go to Cloudinary.
