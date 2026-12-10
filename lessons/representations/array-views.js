export function specifications({followTheTurn, dividedDiagram}) {
  return {
    'grade-two-turn': {
      title: 'Count the rows after a turn',
      instruction: 'How many rows will the tray have after a quarter turn? Follow the outlined dots. Count how many dots are in each new row.',
      setup: parts => followTheTurn(parts, true),
    },
    'partition-tiled-paper': {
      title: 'Slide a cut across the tiled paper',
      instruction: 'Each square covers one square centimeter. If the divider moves one column, how much area changes sides? Slide the handle or use the buttons.',
      setup: parts => dividedDiagram(parts, 'tiles'),
    },
  };
}
