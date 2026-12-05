# Azure deployment and cleanup

The live workshop app uses an existing, explicitly approved shared Linux plan.
No new plan instance was provisioned. Do not modify or delete that shared plan.
Additional traffic still uses the subscription's normal quotas and billing.

## Package a tested release

```powershell
npm run check
pwsh -File .\scripts\package-deploy.ps1
```

The script ships compiled JavaScript and the installed production dependency tree.
It refuses native Windows dependencies; this app's runtime dependencies are JavaScript.
It does not ship source credentials, room data, development dependencies or a build step.

## App settings

Configure these privately on **your new app**, not the shared plan or another app:

- `PUBLIC_BASE_URL`: exact HTTPS app origin, without trailing slash.
- `HOST_PASSWORD`: a random private value of at least 16 characters.
- `RACE_DATA_DIR`: `/home/data/name-race`.
- `WEBSITES_ENABLE_APP_SERVICE_STORAGE`: `true`.
- `SCM_DO_BUILD_DURING_DEPLOYMENT`: `false` for this prebuilt release.
- Startup command: `npm start`; Node runtime: `NODE:24-lts`.

```powershell
az webapp deploy --subscription YOUR_SUBSCRIPTION --resource-group YOUR_GAME_GROUP `
  --name YOUR_GAME_APP --src-path .\name-race-release.zip --type zip
```

Check `/healthz`, host login, QR joining in a separate browser and an actual race.
Never claim a deployment works from an upload response alone.
For the quiz, verify START, one phone answer, CLOSE/reveal, NEXT, and the final
named podium after closing question five. The release reads previous room files;
waiting rooms upgrade at START, while finished legacy rooms upgrade at RESET.
Committed nicknames and quiz answers remain outside the deployment directory.
Unstarted rooms from the previous three-question deployment are also readable:
their obsolete question-count metadata is removed on the next successful write,
without changing browser entries. Reads do not rewrite the files. Started
three-question rooms are rejected rather than silently regraded as five questions.

## Stop the demo

Delete rooms in the host UI. If the app is no longer needed, delete **only your
game app** and its dedicated group after checking its contents. Do not delete a
shared hosting plan or other applications. An ephemeral subscription can expire;
do not promise this demo URL is permanent.
