# Security

## Reporting a vulnerability

Please do not open a public issue. Use **Security > Report a vulnerability** on the
[repository page](https://github.com/eliasbitsch/abb-robotstudio-mcp/security/advisories/new).
Describe what an attacker can do and how to reproduce it. This is a spare-time project, so there is
no guaranteed response time.

## Supported versions

Only the latest release gets fixes. Version 1.x lets any web page open in your browser call the
add-in; please upgrade.

## What to expect

The add-in's protection against web pages is described in the [README](README.md#security). Other
programs running under your Windows account can call the add-in; that is outside its security model.

These tools can move a real robot. They are no safety function and do not replace the
controller's safety system, a safeguarded cell or an operator with an e-stop.
