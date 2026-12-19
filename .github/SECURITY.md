# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `0.1.x` | Yes |

## Reporting a Vulnerability

Please report security vulnerabilities privately via **GitHub Private
Vulnerability Reporting** in this repository:
<https://github.com/vitronium/swarmbench/security/advisories/new>

Do **not** open a public GitHub issue for security vulnerabilities.

When reporting, include:

- Affected version, commit SHA, and command/API surface.
- Minimal offline reproduction steps (avoid including live secrets or third-party credentials).
- Expected vs actual security invariant broken (command injection, path traversal,
  symlink escape, YAML DoS, secret env leakage, XSS, or workflow hijack).

## Threat Model and Out-of-Scope Notes

`swarmbench` applies defense-in-depth guards (`shell: false`, default-deny
environment scrubbing, path/realpath checks, YAML 1.2 safe parsing, disabled git
hooks per command, HTML/XML/JSON-script escaping, and explicit opt-in via
`--allow-command-adapter`).

However, **`swarmbench` is NOT an OS or container sandbox.** Running untrusted
repositories, untrusted verifier scripts, or external agent CLIs via
`--allow-command-adapter` executes arbitrary host processes with the invoking
user's OS permissions. Issues that assume `swarmbench` isolates arbitrary
malicious host binaries without a container/VM boundary are out of scope.
