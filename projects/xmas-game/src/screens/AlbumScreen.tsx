import type { ReactNode } from 'react';
import { useState } from 'react';
import CutsceneView from '../engine/CutsceneView';
import { ITEMS } from '../game/items';
import { closeAlbum, useGameStore } from '../store';
import { ItemPicture } from './ItemPicture';
import { itemEffectText } from './itemEffect';
import { Note } from './Note';
import { BackIcon, CabinIcon, IconButton, NoteIcon } from './shared';

type View = 'list' | 'note' | 'cabin';

const ITEM_COUNT = Object.keys(ITEMS).length;

function EntryRow({ label, icon, onClick }: { label: string; icon: ReactNode; onClick: () => void }) {
  return (
    <li className="border-y border-slate-700 -mt-px">
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={onClick}
        className="flex w-full items-center gap-4 py-3 text-left hover:text-white focus-visible:outline-2 focus-visible:outline-slate-400"
      >
        <span className="flex size-16 shrink-0 items-center justify-center text-slate-300">{icon}</span>
        <span className="font-medium">{label}</span>
      </button>
    </li>
  );
}

export function AlbumScreen() {
  const { save } = useGameStore();
  const [view, setView] = useState<View>('list');
  const toList = () => setView('list');

  if (view === 'cabin') {
    return (
      <CutsceneView>
        <IconButton label="Back" onClick={toList} icon={<BackIcon />} quiet showLabel />
      </CutsceneView>
    );
  }

  return (
    <main className="screen flex flex-col items-center px-4 py-4">
      <div className="w-full max-w-md">
        <header className="flex items-center justify-between">
          <IconButton label="Back" onClick={view === 'note' ? toList : closeAlbum} icon={<BackIcon />} quiet />
          {view === 'list' && (
            <p className="font-mono tabular-nums text-slate-300" aria-label="Items found">
              {save.items.length} / {ITEM_COUNT}
            </p>
          )}
        </header>
        {view === 'note' ? (
          <div className="mt-8 flex justify-center">
            <Note />
          </div>
        ) : (
          <ul className="mt-6">
            <EntryRow label="Note" icon={<NoteIcon />} onClick={() => setView('note')} />
            {save.cabin && <EntryRow label="Cabin" icon={<CabinIcon />} onClick={() => setView('cabin')} />}
            {save.items.map((id) => (
              <li key={id} className="-mt-px flex items-center gap-4 border-y border-slate-700 py-3" data-item={id}>
                <span className="flex size-16 shrink-0 items-center justify-center">
                  <ItemPicture id={id} />
                </span>
                <div>
                  <p className="font-medium">{ITEMS[id].name}</p>
                  <p className="text-sm text-slate-400">{itemEffectText(id)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
