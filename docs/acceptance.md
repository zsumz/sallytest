# Acceptance

sallytest qualifies a released Sallyport protocol through a real public npm
package and a separate downstream GitHub repository. A green unit suite is
necessary, but it is not acceptance. Acceptance ends only when the registry
tarball and immutable GitHub prerelease match the sealed candidate.

## Lanes

### Public canary

A public canary exercises the complete protocol. Use a version shaped like
`0.0.N-fixture.M`. Sallyport derives the `fixture` npm dist-tag from that
prerelease identifier, so the inert `0.0.0` bootstrap remains on `latest`.

Each public canary must produce:

- a signed `v<version>` tag on the protected default branch;
- a successful Sallyport candidate run;
- a 2FA-approved npm stage;
- a public npm version carrying provenance;
- an immutable GitHub prerelease with the Sallyport evidence bundle;
- a durable record in `docs/runs/`.

### Rejection drill

A rejection drill proves that staging does not imply publication. Use a
version shaped like `0.0.N-reject.M`. Inspect the staged bytes, reject the
stage with maintainer 2FA, and record the result. Never approve a rejection
drill and never reuse its signed tag for a different candidate.

## Qualifying a Sallyport release

1. Start from a clean branch based on the protected default branch.
2. Regenerate the caller with the exact released CLI:

   ```sh
   npx sallyport@0.1.0 init --strict --upgrade
   ```

3. Choose a new canary version and update `package.json`, `package-lock.json`,
   and `docs/releases/v<version>.md`.
4. Run the full local gate:

   ```sh
   npm ci
   npm run release:check
   ```

5. Merge through the protected default branch. Create and verify a signed tag:

   ```sh
   git tag --sign v<version> -m "sallytest v<version>"
   git verify-tag v<version>
   git push origin v<version>
   ```

6. Inspect the completed candidate run and the npm stage:

   ```sh
   npm stage view <stage-id>
   npm stage download <stage-id>
   ```

7. For a public canary, approve with maintainer 2FA and invoke the finalizer:

   ```sh
   npm stage approve <stage-id>
   gh workflow run sallyport.yml -f candidate_run_id=<run-id>
   ```

   For a rejection drill, reject with maintainer 2FA instead:

   ```sh
   npm stage reject <stage-id>
   ```

8. Run `npx sallyport@0.1.0 check --remote` and resolve every failure. npm
   settings that require interactive confirmation must be recorded manually.
9. Add `docs/runs/v<version>.md` with the evidence below.

## Evidence record

An acceptance record names facts, not impressions:

- result and lane;
- source commit and signed tag object;
- Sallyport version and full workflow SHA;
- GitHub candidate and finalizer run IDs;
- package, version, and dist-tag;
- candidate SHA-256 and stage ID;
- signer fingerprint and provenance transparency-log entry;
- npm version and integrity;
- immutable GitHub prerelease and attached evidence bundle;
- any manual 2FA action and its timestamp.

If a field cannot be verified, record it as `UNVERIFIED`. Never infer approval,
rejection, publication, or byte identity from an absent public version.
