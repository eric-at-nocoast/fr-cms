import type { Core } from '@strapi/types';

/**
 * The single admin action gating both the Marketplace nav item and Settings -> Plugins.
 *
 * Both surfaces link out to Strapi's commercial marketplace, which a self-hosted federal
 * deployment cannot use and which is an ATO liability regardless of how it is labelled.
 */
const MARKETPLACE_ACTION = 'admin::marketplace.read';

/**
 * Revokes the marketplace permission from every admin role.
 *
 * ORDERING IS LOAD-BEARING: this must run from bootstrap(), never register(). The admin plugin
 * registers its actions and then calls resetSuperAdminPermissions() during its own bootstrap,
 * which re-grants every registered action to Super Admin. Our bootstrap runs after the plugins',
 * so we revoke what it just granted. Moving this to register() would run before the permission
 * exists and silently do nothing.
 *
 * Hiding the UI this way rather than patching packages/core/admin keeps this fork rebaseable.
 * It works because the admin frontend filters nav links against the user's actual DB permissions
 * with no client-side super-admin bypass (see admin/src/features/Auth.tsx, checkUserHasPermissions).
 */
export async function revokeAdminMarketplace(strapi: Core.Strapi): Promise<void> {
  // deleteMany is a no-op when nothing matches, so this is safely idempotent across restarts.
  await strapi.db.query('admin::permission').deleteMany({ where: { action: MARKETPLACE_ACTION } });
}
