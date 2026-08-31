# Security Policy

## Supported Versions

We provide security updates and patches for the current release branch.

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

---

## Reporting a Vulnerability

We take the security of DOTO and user data seriously. If you discover a security vulnerability, please do **not** open a public GitHub issue.

Instead, please responsibly disclose it by emailing the project maintainers or creating a [GitHub Private Security Advisory](https://github.com/your-username/doto/security/advisories/new).

Please include:
1. Description of the vulnerability.
2. Steps to reproduce the issue (proof-of-concept script or reproduction steps).
3. Potential impact on user data or authentication.
4. Suggested remediation if available.

### Our Commitment
- We will acknowledge receipt of your vulnerability report within 48 hours.
- We will provide a timeline for triage, validation, and remediation.
- We will credit security researchers in release notes upon public release of the fix.

---

## Security Best Practices for Self-Hosting

When deploying DOTO to public internet environments:
1. **Always change `AUTH_SECRET`** to a high-entropy random string (`openssl rand -base64 32`).
2. **Use HTTPS / TLS Reverse Proxy** (e.g. Caddy, Nginx, Traefik, Cloudflare Tunnel) to ensure secure transmission of session cookies and passwords.
3. **Keep PostgreSQL isolated** from public internet access (use internal Docker networks or firewall rules).
4. **Regularly update** dependencies and container base images.
