// One journal entry: a stop on the song's line, with its time.
import React from 'react';
import { formatEntryTime } from '../lib/format';

const JournalEntry = ({ entry }) => (
  <li className="entry">
    <span className="entry__stop" aria-hidden="true" />
    <div>
      <p className="entry__text">{entry.text}</p>
      <time className="entry__time" dateTime={entry.timestamp}>
        {formatEntryTime(entry.timestamp)}
      </time>
    </div>
  </li>
);

export default JournalEntry;
