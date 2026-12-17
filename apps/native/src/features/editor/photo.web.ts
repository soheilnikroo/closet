export async function prepareForm(uri: string) {
  const form = new FormData();
  form.append("file", await (await fetch(uri)).blob(), "garment.jpg");
  return form;
}
