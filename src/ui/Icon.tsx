// Own line drawings in the colour of the text. The label of the button says everything, so a screen
// reader skips them.
const PATHS = {
  newTree: 'M4 1.5h5L13 5.5v9H4zM9 1.5v4h4M8.5 7.5v5M6 10h5',
  openFile: 'M1.5 13V3.5h4.5L7.5 5H13v2M1.5 13l2.5-6h11l-2.5 6z',
  saveFile: 'M8 2v8M4.5 7 8 10.5 11.5 7M2.5 13.5h11',
  changePassword: 'M9.5 6.5a3.5 3.5 0 1 1-1-1M8.5 7.5 14 2M11.5 4.5 13.5 6.5',
  savePlain: 'M4 7.5h8v6.5H4zM5.5 7.5V5a2.5 2.5 0 0 1 4.9-.7',
  addPerson: 'M6 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM1.5 14c0-6 9-6 9 0M12.5 5v5M10 7.5h5',
  zoomIn: 'M7 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM10.5 10.5 14 14M7 4.5v5M4.5 7h5',
  zoomOut: 'M7 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM10.5 10.5 14 14M4.5 7h5',
  fit: 'M2 5.5V2h3.5M10.5 2H14v3.5M14 10.5V14h-3.5M5.5 14H2v-3.5',
  close: 'M4 4l8 8M12 4l-8 8',
  edit: 'M2.5 13.5l.8-3.3L11 2.5 13.5 5l-7.7 7.7zM9.5 4 12 6.5',
  delete: 'M2.5 4.5h11M6 4.5V2.5h4v2M4 4.5l.7 9.5h6.6l.7-9.5M6.7 7v4.5M9.3 7v4.5',
  changeType: 'M2.5 5.5h10M10 3l2.5 2.5L10 8M13.5 10.5h-10M6 8l-2.5 2.5L6 13',
  marriage: 'M6 14a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM10 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
}

export type IconName = keyof typeof PATHS

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  )
}
