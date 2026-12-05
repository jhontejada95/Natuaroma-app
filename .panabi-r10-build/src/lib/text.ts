// "{palabra}" en el copy = palabra de acento en serif cursiva.
export function accent(line: string): string {
  const esc = line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc.replace(/\{([^}]+)\}/g, '<em>$1</em>');
}

export function plain(line: string): string {
  return line.replace(/[{}]/g, '');
}

