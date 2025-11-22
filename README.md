## @hoajs/nana

Nana validator middleware for Hoa.

## Installation

```bash
$ npm i @hoajs/nana --save
```

## Quick Start

```js
import { Hoa } from 'hoa'
import { router } from '@hoajs/router'
import { nanaValidator } from '@hoajs/nana'
import { object, string, number } from 'nana'

const app = new Hoa()
app.extend(router())

app.get(
  '/users/:name',
  nanaValidator({
    params: object({
      name: string(),
      age: number()
    })
    // query: object({...}),
    // headers: object({...}),
    // body: object({...}),
    // ...
  }),
  async (ctx) => {
    const name = ctx.req.params.name
    ctx.res.body = `Hello, ${name}!`
  }
)

export default app
```

## Documentation

The documentation is available on [hoa-js.com](https://hoa-js.com/middleware/validator/nana.html)

## Test (100% coverage)

```sh
$ npm test
```

## License

MIT
