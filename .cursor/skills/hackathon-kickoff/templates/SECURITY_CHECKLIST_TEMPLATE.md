# Hackathon Security Checklist: [Project Name]

Use this as a practical release check, not a compliance certificate. Check applicable items, mark the rest **N/A** with a reason, and record evidence or the fix. For a public deployment, do not knowingly ship a critical issue just to complete the demo.

**Owner:** [Name] · **Date:** [Date] · **Environment:** [Local / staging / production]

## 1. Quick release gate
- [ ] **Secrets:** No credentials, tokens, private keys, or real `.env` files in the staged diff or repository history. `.env*` is ignored, with only a safe `.env.example` committed. Run an available scanner (such as Gitleaks or GitHub Secret Scanning). Evidence: [scan / command]
- [ ] **Dependencies:** Lockfile is committed; run the package manager's audit/check (for example `npm audit` for npm) and review fixable high/critical findings. Enable Dependabot alerts/updates when available. Evidence: [command and result]
- [ ] **Inputs:** Server-side validation enforces type, size, range, and allowed values; client-side checks are not treated as security controls.
- [ ] **Injection and output:** Use parameterized database queries and context-appropriate output encoding; do not build SQL, shell commands, or HTML by concatenating untrusted input.
- [ ] **Access control:** Every protected action checks authorization on the server, including object ownership; hiding a button is not authorization.
- [ ] **Abuse limits:** Add request/body limits and rate limits to public or costly endpoints. Set timeouts for external calls.
- [ ] **Data and database:** Use least privilege. If using Supabase, enable RLS on exposed tables and test both permitted and denied reads/writes. Never expose a service-role key in browser code.
- [ ] **Errors and logs:** Do not return stack traces, secrets, or sensitive personal data to users or logs.
- [ ] **Deployment:** HTTPS is enabled. Set appropriate security headers for the framework and deployment; enable HSTS only when the production site is HTTPS and its domain setup is understood.
- [ ] **Public demo:** Test the deployed golden path in a clean/incognito session using non-sensitive demo data.

## 2. Add when the feature applies
- [ ] **Authentication/session:** Use established auth where possible; protect cookies with `Secure`, `HttpOnly`, and suitable `SameSite`; set expiry and logout behavior.
- [ ] **Uploads:** Restrict size and type, verify content server-side, use generated storage names, and prevent uploaded files from being executed.
- [ ] **User-controlled URLs / webhooks:** Block access to private/internal network addresses, validate destinations, and set timeouts.
- [ ] **AI / agents:** Keep provider keys server-side; treat user input and retrieved content as untrusted; validate model output; restrict tools to an allowlist and least privilege; require confirmation for consequential actions.
- [ ] **AI-assisted development (if used):** Do not share secrets or sensitive data with unapproved tools. Treat repository text and retrieved instructions as untrusted; review generated code, dependencies, and commands before using them, then run project tests and security checks.
- [ ] **Payments / sensitive data:** Use the provider's hosted/tokenized flow; do not store card data or collect sensitive data the demo does not need.
- [ ] **Cross-origin/browser protections:** Review CORS, CSRF, clickjacking, and content security policy for the actual app. Consider `X-Content-Type-Options: nosniff`, an appropriate CSP `frame-ancestors` rule (or compatible `X-Frame-Options`), and HSTS only after production HTTPS is correctly configured. Avoid permissive wildcard settings as a shortcut.

## 3. Five-minute threat check
- **Most valuable data or action:** [What could an attacker access or change?]
- **Likely abuse path:** [Who could do what, through which endpoint or UI?]
- **Highest-impact mitigation tested:** [What did you verify?]
- **Known risk accepted for demo:** [Owner, containment, and plan to fix]

## 4. Evidence and follow-up
| Check / finding | Evidence or reproduction | Severity | Owner | Status |
|---|---|---|---|---|
| [Example: unauthenticated access denied] | [Test or command] | [High/Med/Low] | [Name] | [Done/Follow-up/N/A] |

## Reference map (use the current version for the project)
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) — application security requirements.
- [OWASP WSTG](https://owasp.org/www-project-web-security-testing-guide/) — web security testing.
- [MITRE CWE Top 25](https://cwe.mitre.org/top25/) — common software weakness priorities.
- [NIST SSDF](https://csrc.nist.gov/Projects/ssdf) — secure development practices.
- [OWASP Secure Coding Practices](https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/) — secure coding practices; review AI-generated changes with the same standards as human-written code.
- [OWASP Top 10 for LLM Applications](https://owasp.org/www-project-top-10-for-large-language-model-applications/) — risks in AI-enabled applications, not a substitute for secure-AI-development review.
- [SLSA](https://slsa.dev/) and [CIS Benchmarks](https://www.cisecurity.org/cis-benchmarks) — build provenance and platform hardening when relevant to the stack.
- **STRIDE:** Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege; use it to identify plausible threats, not as a required paperwork exercise.
