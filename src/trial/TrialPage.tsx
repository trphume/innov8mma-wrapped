import Papa from 'papaparse';
import { useEffect, useReducer, useState } from 'react';
import inventedFile from '../../data/personas/gi-after-work/gi-after-work.csv?url&no-inline';
import { browserFacts } from './browserFacts';
import { type Font, makePicture } from './makePicture';
import { TrialPicture } from './TrialPicture';

const FACTS = browserFacts();

// This page, without anything that another app added to its address.
const LINK = new URL(window.location.pathname, window.location.href).href;
// LINE opens a link with this in the phone's own browser.
const LINK_OUT_OF_LINE = `${LINK}?openExternalBrowser=1`;

/** Only for finding out what real phones can do. It has no design, and is never in the live site. */
export function TrialPage({ fonts }: { fonts: readonly Font[] }) {
  const [picture, setPicture] = useState<{ file: File; url: string }>();
  const [working, setWorking] = useState(false);
  const [messages, say] = useReducer(
    (before: string[], message: string) => [...before, message],
    [],
  );

  // A phone has no console to look at.
  useEffect(() => {
    const onError = ({ message }: ErrorEvent) => say(`Error: ${message}`);
    const onRejection = ({ reason }: PromiseRejectionEvent) => say(`Error: ${String(reason)}`);
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, [say]);

  async function choose(field: HTMLInputElement) {
    const file = field.files?.[0];
    if (!file) return;
    setWorking(true);
    if (picture) URL.revokeObjectURL(picture.url);
    setPicture(undefined);
    try {
      say(`File of ${file.size} bytes, type "${file.type}"`);
      const [columns = [], ...rows] = Papa.parse<string[]>(await file.text(), {
        skipEmptyLines: true,
      }).data;
      say(`Found ${rows.length} rows and ${columns.length} columns`);

      const start = performance.now();
      const png = await makePicture(<TrialPicture rows={rows.length} />, fonts);
      const seconds = ((performance.now() - start) / 1000).toFixed(1);
      setPicture({ file: png, url: URL.createObjectURL(png) });
      say(`The picture is ready after ${seconds} seconds, ${Math.round(png.size / 1000)} kB`);
    } catch (error) {
      say(`Failed: ${String(error)}`);
    } finally {
      // Otherwise choosing the same file again does nothing.
      field.value = '';
      setWorking(false);
    }
  }

  async function share() {
    if (!picture) return;
    try {
      await navigator.share({ files: [picture.file] });
      say('Share: the browser says that it worked');
    } catch (error) {
      say(`Share failed: ${String(error)}`);
    }
  }

  function save() {
    if (!picture) return;
    const link = document.createElement('a');
    link.href = picture.url;
    link.download = picture.file.name;
    link.click();
    say('Save: the browser was asked. It never says whether it worked, so look for the picture');
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(LINK);
      say('The link is copied');
    } catch (error) {
      say(`Copying failed: ${String(error)}`);
    }
  }

  return (
    <>
      <h2>1. File</h2>
      <p>
        <a href={inventedFile} download="invented-member.csv">
          Get an invented member's file
        </a>
      </p>
      <p>
        <label>
          Choose a CSV file{' '}
          <input
            type="file"
            accept=".csv,text/csv"
            disabled={working}
            onChange={({ currentTarget }) => void choose(currentTarget)}
          />
        </label>
      </p>
      <p>
        <label>
          Choose any file{' '}
          <input
            type="file"
            disabled={working}
            onChange={({ currentTarget }) => void choose(currentTarget)}
          />
        </label>
      </p>

      <h2>2. Picture</h2>
      <p>
        <button type="button" disabled={!picture} onClick={() => void share()}>
          Share the picture
        </button>{' '}
        <button type="button" disabled={!picture} onClick={save}>
          Save the picture
        </button>
      </p>

      <h2>3. Another browser</h2>
      <p>
        <a href={LINK_OUT_OF_LINE}>Open in the real browser</a> (only works in LINE)
      </p>
      <p>
        <button type="button" onClick={() => void copy()}>
          Copy the link
        </button>{' '}
        {LINK}
      </p>

      <h2>What happened</h2>
      <ol aria-live="polite">
        {messages.map((message, i) => (
          // Messages are only ever added at the end.
          <li key={i}>{message}</li>
        ))}
      </ol>

      <h2>This browser</h2>
      <dl>
        {FACTS.map(({ name, value }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {picture && (
        <>
          <h2>The picture itself</h2>
          <p>Press and hold it: some apps can only save a picture that way.</p>
          <img src={picture.url} width="270" height="480" alt="What is shared and saved" />
        </>
      )}
    </>
  );
}
