export function Site({ endereco }: { endereco: string }) {
  return <iframe title="Site" src={endereco} style={{ flex: 1, border: 0, width: '100%' }} />;
}
