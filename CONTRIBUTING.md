# Contributing

Thanks for helping. Bug reports, fixes, new tools and test results from other RobotWare versions or
from real cells are all useful.

## Reporting a bug

Open an issue with the bug report form. The RobotWare version, the controller type (IRC5 or OmniCore,
virtual or real) and the exact tool error matter most. Remove IP addresses, system names and
passwords first.

## Changing code

```bash
npm install
npm run build
npm test
```

- **Tests.** Add a unit test for what you fix or add. `npm test` needs no controller.
- **Live suite.** If you can, run `npm run test:live` too. It needs RobotStudio with one RobotWare 6 and one
  RobotWare 7 virtual controller, changes their state, and refuses real controllers. Say in the
  pull request what you ran it against, or that you did not.
- **New tools.** Describe them for a client that knows nothing else, mark them read-only or
  destructive, and list them in the README (a unit test checks this).
- **Errors.** A failure must surface as an error with the controller's own message, never as a success.
- **Versions.** `package.json` and `addin/RobotStudioBridge.rsaddin` carry the same version. Maintainers
  raise it at release time.

Small, focused pull requests are easiest to review. For a large change, open an issue first.

## Safety

Develop against virtual controllers. Never test an unreviewed change on a real robot.

Contributions are published under the [MIT License](LICENSE).
