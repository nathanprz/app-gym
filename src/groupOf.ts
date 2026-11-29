import { byName } from './exercises';
import { Group } from './exTypes';

export const exerciseGroup = (name: string): Group | undefined => byName(name)?.group;
