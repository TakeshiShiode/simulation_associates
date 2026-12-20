const params = new URL(import.meta.url).search;
const assetUrl = file => new URL(file + params, import.meta.url).href;
const moduleUrl = assetUrl('qemu-system-arm.js');
const print = line => self.postMessage({
    line,
    // Emscripten reports exit here when keepRuntimeAlive skips onExit.
    done: line.startsWith('program exited (with status:')
});

try {
    const {default: runQemu} = await import(moduleUrl);
    await runQemu({
        arguments: ['-machine', 'help'],
        mainScriptUrlOrBlob: moduleUrl,
        locateFile: assetUrl,
        print,
        printErr: print,
        onExit: status => self.postMessage({line: 'Exit status: ' + status, done: true}),
        onAbort: reason => self.postMessage({line: String(reason), done: true})
    });
} catch (error) {
    self.postMessage({line: String(error), done: true});
}
