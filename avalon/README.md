# Avalon — Pass & Play

A browser replica of *The Resistance: Avalon*, built for a group sharing one
phone around a table. Single file, no build step, no server, no dependencies —
open `index.html` and play.

## Playing

1. **Setup** — pick 5–10 players, enter names in seating order, and choose which
   optional roles are in play. Merlin and the Assassin are always dealt.
2. **Role reveal** — the device passes seat to seat. Each player taps to see
   their own role and whatever their role lets them see, then hides it again.
3. **Rounds** — the leader proposes a company, everyone votes in secret, and the
   approved company plays quest cards face down.
4. **Assassination** — if Good takes three quests, the Assassin gets one guess
   at Merlin.

Nothing is ever shown on screen that the current holder of the device shouldn't
see: knowledge is computed once at deal time and each private screen has to be
opened deliberately and hidden before the device moves on.

## Rules implemented

- Good/evil splits and quest sizes for 5–10 players, per the printed rules.
- The fourth quest needs **two** fail cards with 7 or more players.
- Five rejected proposals in a row hands the game to evil.
- Good players cannot play a fail card; the option is disabled for them.
- Quest cards are shuffled before they are revealed, so a fail can't be traced
  to a seat.

### Roles

| Role | Side | Knows |
| --- | --- | --- |
| Merlin | Good | Every servant of evil except Mordred (Oberon included) |
| Percival | Good | Merlin and Morgana, indistinguishable from each other |
| Loyal Servant of Arthur | Good | Nothing |
| Assassin | Evil | The other evil players (except Oberon) |
| Morgana | Evil | The other evil players; appears as Merlin to Percival |
| Mordred | Evil | The other evil players; hidden from Merlin |
| Oberon | Evil | Nothing — and no other evil player knows him |
| Minion of Mordred | Evil | The other evil players (except Oberon) |

Optional roles are capped at the number of evil seats the player count allows,
so an illegal setup can't be dealt.

## Notes

- The game state is saved to `localStorage`, so a reload or an accidental
  back-swipe mid-game offers to resume rather than losing the table.
- Laid out for phones first; works at 360px wide without horizontal scrolling.
- Web fonts load from Google Fonts with system fallbacks, so it still reads
  correctly offline.
