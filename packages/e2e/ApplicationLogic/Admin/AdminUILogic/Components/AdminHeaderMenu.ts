import {type Page} from '@playwright/test';

export function adminHeaderMenu(page: Page) {
  const banner = page.getByRole('banner');
  const createMenu = page.getByRole('menu', {name: 'Create', exact: true});
  const accountMenu = page.getByRole('menu', {name: 'Account menu', exact: true});
  // Named "Color scheme: <current choice>", e.g. "Color scheme: Light".
  const colorSchemeMenu = page.getByRole('menu', {name: /^Color scheme: /});

  // Scoped to the banner: the COS wizard also has a "Create" button.
  const accountMenuButton = banner.getByRole('button', {name: 'Account menu', exact: true});
  const signedInAccount = (name: string | RegExp) =>
    accountMenuButton.getByText(name, typeof name === 'string' ? {exact: true} : undefined);
  const createButton = banner.getByRole('button', {name: 'Create', exact: true});
  const colorSchemeButton = banner.getByRole('button', {name: /^Color scheme: /});

  const accountMenuLogout = accountMenu.getByRole('menuitem', {name: 'Logout', exact: true});
  const colorSchemeOption = (name: 'System' | 'Light' | 'Dark') =>
    colorSchemeMenu.getByRole('menuitemradio', {name, exact: true});

  const createMenuNewDomain = createMenu.getByRole('menuitem', {name: 'Create New Domain', exact: true});
  const createMenuNewCos = createMenu.getByRole('menuitem', {name: 'Create New COS', exact: true});

  return {
    banner,
    createMenu,
    accountMenu,
    colorSchemeMenu,
    accountMenuButton,
    colorSchemeButton,
    signedInAccount,
    createButton,
    accountMenuLogout,
    colorSchemeOption,
    createMenuNewDomain,
    createMenuNewCos,
  };
}
