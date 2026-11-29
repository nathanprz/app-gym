export const muscleGroups = (ex: { group: string; hl?: string[] }) => [{ g: ex.group, strong: true }, ...(ex.hl ?? []).filter((g) => g !== ex.group).map((g) => ({ g, strong: false }))];
