#!/usr/bin/osascript -l JavaScript
// Opens the macOS AirDrop window with the files (or folders) given as arguments.
// Usage: airdrop.js PATH...
// The process stays alive until AirDrop reports that it finished, failed or was cancelled.
ObjC.import('AppKit')

function run(paths) {
  if (paths.length === 0) return 'usage: airdrop.js PATH...'

  const items = $.NSMutableArray.alloc.init
  paths.forEach((path) => items.addObject($.NSURL.fileURLWithPath(path)))

  const app = $.NSApplication.sharedApplication
  app.setActivationPolicy($.NSApplicationActivationPolicyAccessory) // no Dock icon

  const quit = () => app.terminate(null)
  ObjC.registerSubclass({
    name: 'AirDropDelegate',
    protocols: ['NSSharingServiceDelegate'],
    methods: {
      'sharingService:didShareItems:': { types: ['void', ['id', 'id']], implementation: quit },
      // Cancelling the window also arrives here.
      'sharingService:didFailToShareItems:error:': { types: ['void', ['id', 'id', 'id']], implementation: quit },
    },
  })

  const service = $.NSSharingService.sharingServiceNamed($.NSSharingServiceNameSendViaAirDrop)
  if (!service.canPerformWithItems(items)) throw new Error('AirDrop cannot send these items')

  service.delegate = $.AirDropDelegate.alloc.init
  app.activateIgnoringOtherApps(true)
  service.performWithItems(items)
  app.run
}
