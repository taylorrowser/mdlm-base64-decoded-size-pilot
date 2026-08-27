# base64-decoded-size

`base64-decoded-size` reports the decoded byte count of one strict canonical RFC 4648 basic-alphabet Base64 file. It never writes decoded content.

## Requirements

Node.js 24 or newer.

## Use

```sh
node bin/base64-decoded-size.mjs <file>
```

Success writes one compact JSON object to standard output. Invalid Base64 and usage errors write stable JSON to standard error.

```json
{"decodedBytes":3}
```

The whole file is the encoded value. Whitespace, Base64URL characters, malformed or unnecessary padding, and nonzero unused pad bits are invalid. The maximum encoded input size is 1,048,576 bytes.

## Public pilot interface

A fresh checkout can run controlled black-box cases from a fresh temporary directory. Pass one UTF-8 Base64 value to the public pilot entrypoint.

```sh
node /path/to/checkout/bin/pilot-interface.mjs TWFu
```

The Base64 entrypoint maps each declared case token to an exact committed fixture and invokes the file-based CLI. The argument entrypoint forwards declared help and usage tokens. Neither entrypoint writes to the fresh working directory. Omit the value to exercise missing-operand rejection. Add a second argument to exercise extra-operand rejection.

## Test

```sh
npm test
```
