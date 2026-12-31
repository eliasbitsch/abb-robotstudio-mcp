# Controllers: things worth knowing

- **Modes and mastership.** Remote motors-on and program start need AUTO mode. Writes need
  mastership, which the tools take and release around each call. The FlexPendant, an open
  RobotStudio RAPID editor or another client can hold it, and in manual mode the FlexPendant has
  to grant write access. The error says which of these applies.
- **I/O access.** A signal's Access Level decides whether remote clients may write it. Refusals
  come back as the controller's own message, e.g. *rejected by the controller safety access
  restriction mechanism*.
- **RWS sessions.** A controller allows 70 RWS sessions, and an OmniCore allows 5 per client IP.
  The server keeps one session, re-authenticates once for a whole burst when it expires, and
  logs out on shutdown.
- **Event logs.** `rs_event_log` and `rws_event_log` read the same log, share sequence numbers and
  give the same ABB event codes (`50027`, `40160`...). Category (domain) 0, common, holds every
  category except internal (10); 9 is safety.
- **RWS quirks the tools already handle.** Paged lists (signals, event log, directories) are
  followed to the end. OmniCore's event log is read newest-first, working around RobotWare 7.21's
  broken newest-first paging link. A stop followed straight away by a program-pointer reset or a
  start gets a brief "busy" answer from the controller, which is retried.

## Virtual controllers

- **A latched guard stop** (for instance `50027` from the controller's velocity projection) is not
  cleared by motors-on. `rs_clear_guardstop` does what an operator does at the pendant: press
  and release the e-stop, wait for the safety system to settle, then motors-on. It refuses a
  controller that is not stopped unless `force: true`.
- **RobotWare 6 virtual controllers reset their virtual panel whenever a PC SDK client
  connects.** A pressed virtual e-stop, from `rs_set_estop` or from RobotStudio's control panel,
  is released by the next `rs_*` call to that controller. It lands in EmergencyStopReset with
  the motors off. RobotWare 7 keeps the press.
- **Remote RWS access.** A virtual controller accepts RWS only from localhost by default; allow
  other hosts in its RWS settings. `rs_*` needs no RWS at all.
