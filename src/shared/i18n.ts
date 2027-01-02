import strings from './locales/vi.json'

export type StringKey = keyof typeof strings
export type ShellKey = keyof (typeof strings)['shell']
export type AppKey = keyof (typeof strings)['app']
export type FirstLaunchKey = keyof (typeof strings)['firstLaunch']
export type SettingsKey = keyof (typeof strings)['settings']
export type ModelSettingsKey = keyof (typeof strings)['modelSettings']
export type CredentialsKey = keyof (typeof strings)['credentials']
export type LibraryKey = keyof (typeof strings)['library']
export type QueueKey = keyof (typeof strings)['queue']
export type JobStateKey = keyof (typeof strings)['jobStates']
export type ErrorKey = keyof (typeof strings)['errors']

export function t(
  key:
    | `shell.${ShellKey}`
    | `app.${AppKey}`
    | `firstLaunch.${FirstLaunchKey}`
    | `settings.${SettingsKey}`
    | `modelSettings.${ModelSettingsKey}`
    | `credentials.${CredentialsKey}`
    | `library.${LibraryKey}`
    | `queue.${QueueKey}`
    | `jobStates.${JobStateKey}`
    | `errors.${ErrorKey}`,
): string {
  const [section, subKey] = key.split('.') as [keyof typeof strings, string]
  // @ts-expect-error - key splitting
  return strings[section][subKey] || key
}
