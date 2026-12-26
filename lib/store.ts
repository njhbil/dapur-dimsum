export type Player = { name: string; stars: number[]; friends: number; missed: string[]; helper: boolean };

type Store = { last?: string; players: Record<string, Player> };
const KEY = "dapurDimsum";

function read(): Store {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "") as Store;
  } catch {
    return { players: {} };
  }
}

export const lastName = () => read().last ?? "";

export function loadPlayer(name: string, helper: boolean): Player {
  const { players } = read();
  return Object.hasOwn(players, name) ? players[name] : { name, stars: [], friends: 0, missed: [], helper };
}

export function savePlayer(player: Player) {
  const store = read();
  store.players[player.name] = player;
  store.last = player.name;
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    // mode privat: progres hanya bertahan selama halaman terbuka
  }
}
