import { useLayoutEffect } from "react";

/** Next keeps a page alive after you leave it; a menu that was open must not be open on the way back. */
export function useCloseOnHide(setOpen: (open: boolean) => void) {
  useLayoutEffect(() => () => setOpen(false), [setOpen]);
}
