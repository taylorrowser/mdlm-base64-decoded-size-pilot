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

## Test

```sh
npm test
```
