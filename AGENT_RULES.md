# OpenCode Agent Operating Rules

1. **Focused Execution**: Do only the one task I give.
2. **End-to-End Implementation**: A feature needs a database table (reuse existing ones when appropriate), backend API with strict permission checks, volunteer operational screen, and admin control where relevant. No placeholders or dead buttons.
3. **Strict Privacy**: Volunteers must never see payment amounts, UTR, screenshots, or participant contact details (email/mobile).
4. **Testing & Build Verification**: Test with real requests on a test database and execute both backend (`npx tsc`) and frontend (`next build`) builds successfully.
5. **Atomic Commits & Verification**: Commit the real code, push to `origin/main`, and show the output of `git show --stat HEAD`.
6. **Honesty & Transparency**: Never mark work done for a schema migration or checklist edit alone. Always state explicitly what could not be tested.
