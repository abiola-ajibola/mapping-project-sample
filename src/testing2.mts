import { once } from "node:events";
import { createWriteStream, WriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const test1_output = createWriteStream("test1", { highWaterMark: 1 });
const test2_output = createWriteStream("test2", { highWaterMark: 1 });
const alphaNumber = [
  { alpha: "ABCD", numeric: "1234" },
  { alpha: "BCDE", numeric: "2345" },
  { alpha: "CDEF", numeric: "3456" },
  { alpha: "DEFG", numeric: "4567" },
  { alpha: "EFGH", numeric: "5678" },
];

class MyStream1 extends Readable {
  constructor() {
    super({ objectMode: true });
  }
  index = 0;
  objArr = alphaNumber;
  _read(): void {
    this.push(this.objArr[this.index] ?? null);
    this.index++;
  }
}

const myStream1 = new MyStream1();
myStream1.on("error", (error) => {
  console.error("Strem1 Error", error);
});

async function* myGenerator1() {
  for await (let item of alphaNumber) {
    yield item;
  }
}
/* 
////// Writes to only the file in the first pipeline
await pipeline(
  myStream1,
  async function* (source) {
    for await (let data of source) {
      yield data.alpha;
    }
  },
  test2_output,
);

await pipeline(
  myStream1,
  async function* (source) {
    for await (let data of source) {
      yield data.numeric;
    }
  },
  test1_output,
);
///////////////////////////////////////////
// */

/* 
////// Also rites to only the file in the first pipeline
const myIterator1 = myGenerator1();
await pipeline(
  myIterator1,
  async function* (source) {
    for await (let data of source) {
      yield data.alpha;
    }
  },
  test2_output,
);

await pipeline(
  myIterator1,
  async function* (source) {
    for await (let data of source) {
      yield data.numeric;
    }
  },
  test1_output,
);
//////////////////////////////////////////
//  */

myStream1.on("readable", async function () {
  let chunk: (typeof alphaNumber)[0];
  while ((chunk = myStream1.read()) !== null) {
    console.log({ chunk });
    const awaitDrain1 = !test1_output.write(chunk.alpha + "\n");
    const awaitDrain2 = !test2_output.write(chunk.numeric + "\n");
    if (awaitDrain1) {
      console.log("Await drain1");
      await once(test1_output, "drain");
    }
    if (awaitDrain2) {
      console.log("Await drain2");
      await once(test2_output, "drain");
    }
  }
});
