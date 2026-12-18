// wasm/swisseph.js
var swisseph_exports = {};
__export(swisseph_exports, {
  default: () => e
});
async function e(e3 = {}) {
  var r2, t2 = e3, o2 = "./this.program", n2 = import.meta.url, a2 = "";
  try {
    a2 = new URL(".", n2).href;
  } catch {
  }
  r2 = async (e4) => {
    var r3 = await fetch(e4, { credentials: "same-origin" });
    if (r3.ok) return r3.arrayBuffer();
    throw new Error(r3.status + " : " + r3.url);
  };
  var s2, i2, l2, d, u, c, m, f2, _2, w, h2, p2, v = console.log.bind(console), g = console.error.bind(console), y = false;
  function E3() {
    if (!y) {
      var e4 = ce();
      0 == e4 && (e4 += 4);
      var r3 = b(_2, e4 >> 2), t3 = b(_2, e4 + 4 >> 2);
      34821223 == r3 && 2310721022 == t3 || x(`Stack overflow! Stack cookie has been overwritten at ${T(e4)}, expected hex dwords 0x89BACDFE and 0x2135467, but received ${T(t3)} ${T(r3)}`);
    }
  }
  function k(e4, r3, t3) {
    const o3 = e4.BYTES_PER_ELEMENT, n3 = r3 * o3;
    if (r3 <= 0 && x(`segmentation fault ${t3} ${o3} bytes at address ${n3}`), F) {
      var a3 = fe(0);
      n3 + o3 > a3 && x(`segmentation fault, exceeded the top of the available dynamic heap when ${t3} ${o3} bytes at address ${n3}. DYNAMICTOP=${a3}`), a3 < me() && x(`brk >= _emscripten_stack_get_base() (brk=${a3}, _emscripten_stack_get_base()=${me()})`), a3 > d.buffer.byteLength && x(`brk <= wasmMemory.buffer.byteLength (brk=${a3}, wasmMemory.buffer.byteLength=${d.buffer.byteLength})`);
    }
    return r3;
  }
  function b(e4, r3) {
    return e4[k(e4, r3, "loading")];
  }
  function D(e4, r3, t3) {
    return e4[k(e4, r3, "storing")] = t3;
  }
  var S3, F = false;
  function A2() {
    var e4 = d.buffer;
    u = new Int8Array(e4), m = new Int16Array(e4), c = new Uint8Array(e4), f2 = new Int32Array(e4), _2 = new Uint32Array(e4), w = new Float32Array(e4), h2 = new Float64Array(e4), p2 = new BigInt64Array(e4), new BigUint64Array(e4);
  }
  function x(e4) {
    t2.onAbort?.(e4), g(e4 = "Aborted(" + e4 + ")"), y = true, e4 += ". Build with -sASSERTIONS for more info.";
    var r3 = new WebAssembly.RuntimeError(e4);
    throw l2?.(r3), r3;
  }
  function P() {
    return t2.locateFile ? (e4 = "swisseph.wasm", t2.locateFile ? t2.locateFile(e4, a2) : a2 + e4) : new URL("swisseph.wasm", import.meta.url).href;
    var e4;
  }
  async function M(e4) {
    if (!s2) try {
      var t3 = await r2(e4);
      return new Uint8Array(t3);
    } catch {
    }
    return (function(e5) {
      if (e5 == S3 && s2) return new Uint8Array(s2);
      throw "both async and sync fetching of the wasm failed";
    })(e4);
  }
  async function N(e4, r3, t3) {
    if (!e4) try {
      var o3 = fetch(r3, { credentials: "same-origin" });
      return await WebAssembly.instantiateStreaming(o3, t3);
    } catch (e5) {
      g(`wasm streaming compile failed: ${e5}`), g("falling back to ArrayBuffer instantiation");
    }
    return (async function(e5, r4) {
      try {
        var t4 = await M(e5);
        return await WebAssembly.instantiate(t4, r4);
      } catch (e6) {
        g(`failed to asynchronously prepare wasm: ${e6}`), x(e6);
      }
    })(r3, t3);
  }
  var B = (e4) => {
    for (; e4.length > 0; ) e4.shift()(t2);
  }, R = [], C = (e4) => R.push(e4), j = [], z = (e4) => j.push(e4);
  var T = (e4) => "0x" + (e4 >>>= 0).toString(16).padStart(8, "0");
  var I = () => {
    var e4 = b(f2, +ae.varargs >> 2);
    return ae.varargs += 4, e4;
  }, L2 = I, O = { isAbs: (e4) => "/" === e4.charAt(0), splitPath: (e4) => /^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/.exec(e4).slice(1), normalizeArray: (e4, r3) => {
    for (var t3 = 0, o3 = e4.length - 1; o3 >= 0; o3--) {
      var n3 = e4[o3];
      "." === n3 ? e4.splice(o3, 1) : ".." === n3 ? (e4.splice(o3, 1), t3++) : t3 && (e4.splice(o3, 1), t3--);
    }
    if (r3) for (; t3; t3--) e4.unshift("..");
    return e4;
  }, normalize: (e4) => {
    var r3 = O.isAbs(e4), t3 = "/" === e4.slice(-1);
    return (e4 = O.normalizeArray(e4.split("/").filter((e5) => !!e5), !r3).join("/")) || r3 || (e4 = "."), e4 && t3 && (e4 += "/"), (r3 ? "/" : "") + e4;
  }, dirname: (e4) => {
    var r3 = O.splitPath(e4), t3 = r3[0], o3 = r3[1];
    return t3 || o3 ? (o3 && (o3 = o3.slice(0, -1)), t3 + o3) : ".";
  }, basename: (e4) => e4 && e4.match(/([^\/]+|\/)\/*$/)[1], join: (...e4) => O.normalize(e4.join("/")), join2: (e4, r3) => O.normalize(e4 + "/" + r3) }, $2 = (e4) => {
    ($2 = (e5) => crypto.getRandomValues(e5))(e4);
  }, U = { resolve: (...e4) => {
    for (var r3 = "", t3 = false, o3 = e4.length - 1; o3 >= -1 && !t3; o3--) {
      var n3 = o3 >= 0 ? e4[o3] : oe.cwd();
      if ("string" != typeof n3) throw new TypeError("Arguments to path.resolve must be strings");
      if (!n3) return "";
      r3 = n3 + "/" + r3, t3 = O.isAbs(n3);
    }
    return (t3 ? "/" : "") + (r3 = O.normalizeArray(r3.split("/").filter((e5) => !!e5), !t3).join("/")) || ".";
  }, relative: (e4, r3) => {
    function t3(e5) {
      for (var r4 = 0; r4 < e5.length && "" === e5[r4]; r4++) ;
      for (var t4 = e5.length - 1; t4 >= 0 && "" === e5[t4]; t4--) ;
      return r4 > t4 ? [] : e5.slice(r4, t4 - r4 + 1);
    }
    e4 = U.resolve(e4).slice(1), r3 = U.resolve(r3).slice(1);
    for (var o3 = t3(e4.split("/")), n3 = t3(r3.split("/")), a3 = Math.min(o3.length, n3.length), s3 = a3, i3 = 0; i3 < a3; i3++) if (o3[i3] !== n3[i3]) {
      s3 = i3;
      break;
    }
    var l3 = [];
    for (i3 = s3; i3 < o3.length; i3++) l3.push("..");
    return (l3 = l3.concat(n3.slice(s3))).join("/");
  } }, q = "undefined" != typeof TextDecoder ? new TextDecoder() : void 0, W = (e4, r3 = 0, t3, o3) => {
    var n3 = ((e5, r4, t4, o4) => {
      var n4 = r4 + t4;
      if (o4) return n4;
      for (; e5[r4] && !(r4 >= n4); ) ++r4;
      return r4;
    })(e4, r3, t3, o3);
    if (n3 - r3 > 16 && e4.buffer && q) return q.decode(e4.subarray(r3, n3));
    for (var a3 = ""; r3 < n3; ) {
      var s3 = e4[r3++];
      if (128 & s3) {
        var i3 = 63 & e4[r3++];
        if (192 != (224 & s3)) {
          var l3 = 63 & e4[r3++];
          if ((s3 = 224 == (240 & s3) ? (15 & s3) << 12 | i3 << 6 | l3 : (7 & s3) << 18 | i3 << 12 | l3 << 6 | 63 & e4[r3++]) < 65536) a3 += String.fromCharCode(s3);
          else {
            var d2 = s3 - 65536;
            a3 += String.fromCharCode(55296 | d2 >> 10, 56320 | 1023 & d2);
          }
        } else a3 += String.fromCharCode((31 & s3) << 6 | i3);
      } else a3 += String.fromCharCode(s3);
    }
    return a3;
  }, H = [], V = (e4) => {
    for (var r3 = 0, t3 = 0; t3 < e4.length; ++t3) {
      var o3 = e4.charCodeAt(t3);
      o3 <= 127 ? r3++ : o3 <= 2047 ? r3 += 2 : o3 >= 55296 && o3 <= 57343 ? (r3 += 4, ++t3) : r3 += 3;
    }
    return r3;
  }, X = (e4, r3, t3, o3) => {
    if (!(o3 > 0)) return 0;
    for (var n3 = t3, a3 = t3 + o3 - 1, s3 = 0; s3 < e4.length; ++s3) {
      var i3 = e4.codePointAt(s3);
      if (i3 <= 127) {
        if (t3 >= a3) break;
        r3[t3++] = i3;
      } else if (i3 <= 2047) {
        if (t3 + 1 >= a3) break;
        r3[t3++] = 192 | i3 >> 6, r3[t3++] = 128 | 63 & i3;
      } else if (i3 <= 65535) {
        if (t3 + 2 >= a3) break;
        r3[t3++] = 224 | i3 >> 12, r3[t3++] = 128 | i3 >> 6 & 63, r3[t3++] = 128 | 63 & i3;
      } else {
        if (t3 + 3 >= a3) break;
        r3[t3++] = 240 | i3 >> 18, r3[t3++] = 128 | i3 >> 12 & 63, r3[t3++] = 128 | i3 >> 6 & 63, r3[t3++] = 128 | 63 & i3, s3++;
      }
    }
    return r3[t3] = 0, t3 - n3;
  }, G = (e4, r3, t3) => {
    var o3 = V(e4) + 1, n3 = new Array(o3), a3 = X(e4, n3, 0, n3.length);
    return n3.length = a3, n3;
  }, Y = { ttys: [], init() {
  }, shutdown() {
  }, register(e4, r3) {
    Y.ttys[e4] = { input: [], output: [], ops: r3 }, oe.registerDevice(e4, Y.stream_ops);
  }, stream_ops: { open(e4) {
    var r3 = Y.ttys[e4.node.rdev];
    if (!r3) throw new oe.ErrnoError(43);
    e4.tty = r3, e4.seekable = false;
  }, close(e4) {
    e4.tty.ops.fsync(e4.tty);
  }, fsync(e4) {
    e4.tty.ops.fsync(e4.tty);
  }, read(e4, r3, t3, o3, n3) {
    if (!e4.tty || !e4.tty.ops.get_char) throw new oe.ErrnoError(60);
    for (var a3 = 0, s3 = 0; s3 < o3; s3++) {
      var i3;
      try {
        i3 = e4.tty.ops.get_char(e4.tty);
      } catch (e5) {
        throw new oe.ErrnoError(29);
      }
      if (void 0 === i3 && 0 === a3) throw new oe.ErrnoError(6);
      if (null == i3) break;
      a3++, r3[t3 + s3] = i3;
    }
    return a3 && (e4.node.atime = Date.now()), a3;
  }, write(e4, r3, t3, o3, n3) {
    if (!e4.tty || !e4.tty.ops.put_char) throw new oe.ErrnoError(60);
    try {
      for (var a3 = 0; a3 < o3; a3++) e4.tty.ops.put_char(e4.tty, r3[t3 + a3]);
    } catch (e5) {
      throw new oe.ErrnoError(29);
    }
    return o3 && (e4.node.mtime = e4.node.ctime = Date.now()), a3;
  } }, default_tty_ops: { get_char: (e4) => (() => {
    if (!H.length) {
      var e5 = null;
      if ("undefined" != typeof window && "function" == typeof window.prompt && null !== (e5 = window.prompt("Input: ")) && (e5 += "\n"), !e5) return null;
      H = G(e5);
    }
    return H.shift();
  })(), put_char(e4, r3) {
    null === r3 || 10 === r3 ? (v(W(e4.output)), e4.output = []) : 0 != r3 && e4.output.push(r3);
  }, fsync(e4) {
    e4.output?.length > 0 && (v(W(e4.output)), e4.output = []);
  }, ioctl_tcgets: (e4) => ({ c_iflag: 25856, c_oflag: 5, c_cflag: 191, c_lflag: 35387, c_cc: [3, 28, 127, 21, 4, 0, 1, 0, 17, 19, 26, 0, 18, 15, 23, 22, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }), ioctl_tcsets: (e4, r3, t3) => 0, ioctl_tiocgwinsz: (e4) => [24, 80] }, default_tty1_ops: { put_char(e4, r3) {
    null === r3 || 10 === r3 ? (g(W(e4.output)), e4.output = []) : 0 != r3 && e4.output.push(r3);
  }, fsync(e4) {
    e4.output?.length > 0 && (g(W(e4.output)), e4.output = []);
  } } }, K = (e4) => {
    x();
  }, J = { ops_table: null, mount: (e4) => J.createNode(null, "/", 16895, 0), createNode(e4, r3, t3, o3) {
    if (oe.isBlkdev(t3) || oe.isFIFO(t3)) throw new oe.ErrnoError(63);
    J.ops_table ||= { dir: { node: { getattr: J.node_ops.getattr, setattr: J.node_ops.setattr, lookup: J.node_ops.lookup, mknod: J.node_ops.mknod, rename: J.node_ops.rename, unlink: J.node_ops.unlink, rmdir: J.node_ops.rmdir, readdir: J.node_ops.readdir, symlink: J.node_ops.symlink }, stream: { llseek: J.stream_ops.llseek } }, file: { node: { getattr: J.node_ops.getattr, setattr: J.node_ops.setattr }, stream: { llseek: J.stream_ops.llseek, read: J.stream_ops.read, write: J.stream_ops.write, mmap: J.stream_ops.mmap, msync: J.stream_ops.msync } }, link: { node: { getattr: J.node_ops.getattr, setattr: J.node_ops.setattr, readlink: J.node_ops.readlink }, stream: {} }, chrdev: { node: { getattr: J.node_ops.getattr, setattr: J.node_ops.setattr }, stream: oe.chrdev_stream_ops } };
    var n3 = oe.createNode(e4, r3, t3, o3);
    return oe.isDir(n3.mode) ? (n3.node_ops = J.ops_table.dir.node, n3.stream_ops = J.ops_table.dir.stream, n3.contents = {}) : oe.isFile(n3.mode) ? (n3.node_ops = J.ops_table.file.node, n3.stream_ops = J.ops_table.file.stream, n3.usedBytes = 0, n3.contents = null) : oe.isLink(n3.mode) ? (n3.node_ops = J.ops_table.link.node, n3.stream_ops = J.ops_table.link.stream) : oe.isChrdev(n3.mode) && (n3.node_ops = J.ops_table.chrdev.node, n3.stream_ops = J.ops_table.chrdev.stream), n3.atime = n3.mtime = n3.ctime = Date.now(), e4 && (e4.contents[r3] = n3, e4.atime = e4.mtime = e4.ctime = n3.atime), n3;
  }, getFileDataAsTypedArray: (e4) => e4.contents ? e4.contents.subarray ? e4.contents.subarray(0, e4.usedBytes) : new Uint8Array(e4.contents) : new Uint8Array(0), expandFileStorage(e4, r3) {
    var t3 = e4.contents ? e4.contents.length : 0;
    if (!(t3 >= r3)) {
      r3 = Math.max(r3, t3 * (t3 < 1048576 ? 2 : 1.125) >>> 0), 0 != t3 && (r3 = Math.max(r3, 256));
      var o3 = e4.contents;
      e4.contents = new Uint8Array(r3), e4.usedBytes > 0 && e4.contents.set(o3.subarray(0, e4.usedBytes), 0);
    }
  }, resizeFileStorage(e4, r3) {
    if (e4.usedBytes != r3) if (0 == r3) e4.contents = null, e4.usedBytes = 0;
    else {
      var t3 = e4.contents;
      e4.contents = new Uint8Array(r3), t3 && e4.contents.set(t3.subarray(0, Math.min(r3, e4.usedBytes))), e4.usedBytes = r3;
    }
  }, node_ops: { getattr(e4) {
    var r3 = {};
    return r3.dev = oe.isChrdev(e4.mode) ? e4.id : 1, r3.ino = e4.id, r3.mode = e4.mode, r3.nlink = 1, r3.uid = 0, r3.gid = 0, r3.rdev = e4.rdev, oe.isDir(e4.mode) ? r3.size = 4096 : oe.isFile(e4.mode) ? r3.size = e4.usedBytes : oe.isLink(e4.mode) ? r3.size = e4.link.length : r3.size = 0, r3.atime = new Date(e4.atime), r3.mtime = new Date(e4.mtime), r3.ctime = new Date(e4.ctime), r3.blksize = 4096, r3.blocks = Math.ceil(r3.size / r3.blksize), r3;
  }, setattr(e4, r3) {
    for (const t3 of ["mode", "atime", "mtime", "ctime"]) null != r3[t3] && (e4[t3] = r3[t3]);
    void 0 !== r3.size && J.resizeFileStorage(e4, r3.size);
  }, lookup(e4, r3) {
    throw J.doesNotExistError || (J.doesNotExistError = new oe.ErrnoError(44), J.doesNotExistError.stack = "<generic error, no stack>"), J.doesNotExistError;
  }, mknod: (e4, r3, t3, o3) => J.createNode(e4, r3, t3, o3), rename(e4, r3, t3) {
    var o3;
    try {
      o3 = oe.lookupNode(r3, t3);
    } catch (e5) {
    }
    if (o3) {
      if (oe.isDir(e4.mode)) for (var n3 in o3.contents) throw new oe.ErrnoError(55);
      oe.hashRemoveNode(o3);
    }
    delete e4.parent.contents[e4.name], r3.contents[t3] = e4, e4.name = t3, r3.ctime = r3.mtime = e4.parent.ctime = e4.parent.mtime = Date.now();
  }, unlink(e4, r3) {
    delete e4.contents[r3], e4.ctime = e4.mtime = Date.now();
  }, rmdir(e4, r3) {
    var t3 = oe.lookupNode(e4, r3);
    for (var o3 in t3.contents) throw new oe.ErrnoError(55);
    delete e4.contents[r3], e4.ctime = e4.mtime = Date.now();
  }, readdir: (e4) => [".", "..", ...Object.keys(e4.contents)], symlink(e4, r3, t3) {
    var o3 = J.createNode(e4, r3, 41471, 0);
    return o3.link = t3, o3;
  }, readlink(e4) {
    if (!oe.isLink(e4.mode)) throw new oe.ErrnoError(28);
    return e4.link;
  } }, stream_ops: { read(e4, r3, t3, o3, n3) {
    var a3 = e4.node.contents;
    if (n3 >= e4.node.usedBytes) return 0;
    var s3 = Math.min(e4.node.usedBytes - n3, o3);
    if (s3 > 8 && a3.subarray) r3.set(a3.subarray(n3, n3 + s3), t3);
    else for (var i3 = 0; i3 < s3; i3++) r3[t3 + i3] = a3[n3 + i3];
    return s3;
  }, write(e4, r3, t3, o3, n3, a3) {
    if (r3.buffer === u.buffer && (a3 = false), !o3) return 0;
    var s3 = e4.node;
    if (s3.mtime = s3.ctime = Date.now(), r3.subarray && (!s3.contents || s3.contents.subarray)) {
      if (a3) return s3.contents = r3.subarray(t3, t3 + o3), s3.usedBytes = o3, o3;
      if (0 === s3.usedBytes && 0 === n3) return s3.contents = r3.slice(t3, t3 + o3), s3.usedBytes = o3, o3;
      if (n3 + o3 <= s3.usedBytes) return s3.contents.set(r3.subarray(t3, t3 + o3), n3), o3;
    }
    if (J.expandFileStorage(s3, n3 + o3), s3.contents.subarray && r3.subarray) s3.contents.set(r3.subarray(t3, t3 + o3), n3);
    else for (var i3 = 0; i3 < o3; i3++) s3.contents[n3 + i3] = r3[t3 + i3];
    return s3.usedBytes = Math.max(s3.usedBytes, n3 + o3), o3;
  }, llseek(e4, r3, t3) {
    var o3 = r3;
    if (1 === t3 ? o3 += e4.position : 2 === t3 && oe.isFile(e4.node.mode) && (o3 += e4.node.usedBytes), o3 < 0) throw new oe.ErrnoError(28);
    return o3;
  }, mmap(e4, r3, t3, o3, n3) {
    if (!oe.isFile(e4.node.mode)) throw new oe.ErrnoError(43);
    var a3, s3, i3 = e4.node.contents;
    if (2 & n3 || !i3 || i3.buffer !== u.buffer) {
      if (s3 = true, !(a3 = K())) throw new oe.ErrnoError(48);
      i3 && ((t3 > 0 || t3 + r3 < i3.length) && (i3 = i3.subarray ? i3.subarray(t3, t3 + r3) : Array.prototype.slice.call(i3, t3, t3 + r3)), u.set(i3, a3));
    } else s3 = false, a3 = i3.byteOffset;
    return { ptr: a3, allocated: s3 };
  }, msync: (e4, r3, t3, o3, n3) => (J.stream_ops.write(e4, r3, 0, o3, t3, false), 0) } }, Q = (e4, r3) => {
    var t3 = 0;
    return e4 && (t3 |= 365), r3 && (t3 |= 146), t3;
  }, Z = 0, ee = null, re = [], te = async (e4, o3, n3, a3, s3, i3, l3, d2) => {
    var u2 = o3 ? U.resolve(O.join2(e4, o3)) : e4;
    Z++, t2.monitorRunDependencies?.(Z);
    try {
      var c2 = n3;
      "string" == typeof n3 && (c2 = await (async (e5) => {
        var t3 = await r2(e5);
        return new Uint8Array(t3);
      })(n3)), c2 = await (async (e5, r3) => {
        for (var t3 of ("undefined" != typeof Browser && Browser.init(), re)) if (t3.canHandle(r3)) return t3.handle(e5, r3);
        return e5;
      })(c2, u2), d2?.(), i3 || ((...e5) => {
        oe.createDataFile(...e5);
      })(e4, o3, c2, a3, s3, l3);
    } finally {
      (() => {
        if (Z--, t2.monitorRunDependencies?.(Z), 0 == Z && ee) {
          var e5 = ee;
          ee = null, e5();
        }
      })();
    }
  }, oe = { root: null, mounts: [], devices: {}, streams: [], nextInode: 1, nameTable: null, currentPath: "/", initialized: false, ignorePermissions: true, filesystems: null, syncFSRequests: 0, readFiles: {}, ErrnoError: class {
    name = "ErrnoError";
    constructor(e4) {
      this.errno = e4;
    }
  }, FSStream: class {
    shared = {};
    get object() {
      return this.node;
    }
    set object(e4) {
      this.node = e4;
    }
    get isRead() {
      return 1 != (2097155 & this.flags);
    }
    get isWrite() {
      return !!(2097155 & this.flags);
    }
    get isAppend() {
      return 1024 & this.flags;
    }
    get flags() {
      return this.shared.flags;
    }
    set flags(e4) {
      this.shared.flags = e4;
    }
    get position() {
      return this.shared.position;
    }
    set position(e4) {
      this.shared.position = e4;
    }
  }, FSNode: class {
    node_ops = {};
    stream_ops = {};
    readMode = 365;
    writeMode = 146;
    mounted = null;
    constructor(e4, r3, t3, o3) {
      e4 || (e4 = this), this.parent = e4, this.mount = e4.mount, this.id = oe.nextInode++, this.name = r3, this.mode = t3, this.rdev = o3, this.atime = this.mtime = this.ctime = Date.now();
    }
    get read() {
      return (this.mode & this.readMode) === this.readMode;
    }
    set read(e4) {
      e4 ? this.mode |= this.readMode : this.mode &= ~this.readMode;
    }
    get write() {
      return (this.mode & this.writeMode) === this.writeMode;
    }
    set write(e4) {
      e4 ? this.mode |= this.writeMode : this.mode &= ~this.writeMode;
    }
    get isFolder() {
      return oe.isDir(this.mode);
    }
    get isDevice() {
      return oe.isChrdev(this.mode);
    }
  }, lookupPath(e4, r3 = {}) {
    if (!e4) throw new oe.ErrnoError(44);
    r3.follow_mount ??= true, O.isAbs(e4) || (e4 = oe.cwd() + "/" + e4);
    e: for (var t3 = 0; t3 < 40; t3++) {
      for (var o3 = e4.split("/").filter((e5) => !!e5), n3 = oe.root, a3 = "/", s3 = 0; s3 < o3.length; s3++) {
        var i3 = s3 === o3.length - 1;
        if (i3 && r3.parent) break;
        if ("." !== o3[s3]) if (".." !== o3[s3]) {
          a3 = O.join2(a3, o3[s3]);
          try {
            n3 = oe.lookupNode(n3, o3[s3]);
          } catch (e5) {
            if (44 === e5?.errno && i3 && r3.noent_okay) return { path: a3 };
            throw e5;
          }
          if (!oe.isMountpoint(n3) || i3 && !r3.follow_mount || (n3 = n3.mounted.root), oe.isLink(n3.mode) && (!i3 || r3.follow)) {
            if (!n3.node_ops.readlink) throw new oe.ErrnoError(52);
            var l3 = n3.node_ops.readlink(n3);
            O.isAbs(l3) || (l3 = O.dirname(a3) + "/" + l3), e4 = l3 + "/" + o3.slice(s3 + 1).join("/");
            continue e;
          }
        } else {
          if (a3 = O.dirname(a3), oe.isRoot(n3)) {
            e4 = a3 + "/" + o3.slice(s3 + 1).join("/"), t3--;
            continue e;
          }
          n3 = n3.parent;
        }
      }
      return { path: a3, node: n3 };
    }
    throw new oe.ErrnoError(32);
  }, getPath(e4) {
    for (var r3; ; ) {
      if (oe.isRoot(e4)) {
        var t3 = e4.mount.mountpoint;
        return r3 ? "/" !== t3[t3.length - 1] ? `${t3}/${r3}` : t3 + r3 : t3;
      }
      r3 = r3 ? `${e4.name}/${r3}` : e4.name, e4 = e4.parent;
    }
  }, hashName(e4, r3) {
    for (var t3 = 0, o3 = 0; o3 < r3.length; o3++) t3 = (t3 << 5) - t3 + r3.charCodeAt(o3) | 0;
    return (e4 + t3 >>> 0) % oe.nameTable.length;
  }, hashAddNode(e4) {
    var r3 = oe.hashName(e4.parent.id, e4.name);
    e4.name_next = oe.nameTable[r3], oe.nameTable[r3] = e4;
  }, hashRemoveNode(e4) {
    var r3 = oe.hashName(e4.parent.id, e4.name);
    if (oe.nameTable[r3] === e4) oe.nameTable[r3] = e4.name_next;
    else for (var t3 = oe.nameTable[r3]; t3; ) {
      if (t3.name_next === e4) {
        t3.name_next = e4.name_next;
        break;
      }
      t3 = t3.name_next;
    }
  }, lookupNode(e4, r3) {
    var t3 = oe.mayLookup(e4);
    if (t3) throw new oe.ErrnoError(t3);
    for (var o3 = oe.hashName(e4.id, r3), n3 = oe.nameTable[o3]; n3; n3 = n3.name_next) {
      var a3 = n3.name;
      if (n3.parent.id === e4.id && a3 === r3) return n3;
    }
    return oe.lookup(e4, r3);
  }, createNode(e4, r3, t3, o3) {
    var n3 = new oe.FSNode(e4, r3, t3, o3);
    return oe.hashAddNode(n3), n3;
  }, destroyNode(e4) {
    oe.hashRemoveNode(e4);
  }, isRoot: (e4) => e4 === e4.parent, isMountpoint: (e4) => !!e4.mounted, isFile: (e4) => 32768 == (61440 & e4), isDir: (e4) => 16384 == (61440 & e4), isLink: (e4) => 40960 == (61440 & e4), isChrdev: (e4) => 8192 == (61440 & e4), isBlkdev: (e4) => 24576 == (61440 & e4), isFIFO: (e4) => 4096 == (61440 & e4), isSocket: (e4) => !(49152 & ~e4), flagsToPermissionString(e4) {
    var r3 = ["r", "w", "rw"][3 & e4];
    return 512 & e4 && (r3 += "w"), r3;
  }, nodePermissions: (e4, r3) => oe.ignorePermissions || (!r3.includes("r") || 292 & e4.mode) && (!r3.includes("w") || 146 & e4.mode) && (!r3.includes("x") || 73 & e4.mode) ? 0 : 2, mayLookup(e4) {
    if (!oe.isDir(e4.mode)) return 54;
    var r3 = oe.nodePermissions(e4, "x");
    return r3 || (e4.node_ops.lookup ? 0 : 2);
  }, mayCreate(e4, r3) {
    if (!oe.isDir(e4.mode)) return 54;
    try {
      oe.lookupNode(e4, r3);
      return 20;
    } catch (e5) {
    }
    return oe.nodePermissions(e4, "wx");
  }, mayDelete(e4, r3, t3) {
    var o3;
    try {
      o3 = oe.lookupNode(e4, r3);
    } catch (e5) {
      return e5.errno;
    }
    var n3 = oe.nodePermissions(e4, "wx");
    if (n3) return n3;
    if (t3) {
      if (!oe.isDir(o3.mode)) return 54;
      if (oe.isRoot(o3) || oe.getPath(o3) === oe.cwd()) return 10;
    } else if (oe.isDir(o3.mode)) return 31;
    return 0;
  }, mayOpen: (e4, r3) => e4 ? oe.isLink(e4.mode) ? 32 : oe.isDir(e4.mode) && ("r" !== oe.flagsToPermissionString(r3) || 576 & r3) ? 31 : oe.nodePermissions(e4, oe.flagsToPermissionString(r3)) : 44, checkOpExists(e4, r3) {
    if (!e4) throw new oe.ErrnoError(r3);
    return e4;
  }, MAX_OPEN_FDS: 4096, nextfd() {
    for (var e4 = 0; e4 <= oe.MAX_OPEN_FDS; e4++) if (!oe.streams[e4]) return e4;
    throw new oe.ErrnoError(33);
  }, getStreamChecked(e4) {
    var r3 = oe.getStream(e4);
    if (!r3) throw new oe.ErrnoError(8);
    return r3;
  }, getStream: (e4) => oe.streams[e4], createStream: (e4, r3 = -1) => (e4 = Object.assign(new oe.FSStream(), e4), -1 == r3 && (r3 = oe.nextfd()), e4.fd = r3, oe.streams[r3] = e4, e4), closeStream(e4) {
    oe.streams[e4] = null;
  }, dupStream(e4, r3 = -1) {
    var t3 = oe.createStream(e4, r3);
    return t3.stream_ops?.dup?.(t3), t3;
  }, doSetAttr(e4, r3, t3) {
    var o3 = e4?.stream_ops.setattr, n3 = o3 ? e4 : r3;
    o3 ??= r3.node_ops.setattr, oe.checkOpExists(o3, 63), o3(n3, t3);
  }, chrdev_stream_ops: { open(e4) {
    var r3 = oe.getDevice(e4.node.rdev);
    e4.stream_ops = r3.stream_ops, e4.stream_ops.open?.(e4);
  }, llseek() {
    throw new oe.ErrnoError(70);
  } }, major: (e4) => e4 >> 8, minor: (e4) => 255 & e4, makedev: (e4, r3) => e4 << 8 | r3, registerDevice(e4, r3) {
    oe.devices[e4] = { stream_ops: r3 };
  }, getDevice: (e4) => oe.devices[e4], getMounts(e4) {
    for (var r3 = [], t3 = [e4]; t3.length; ) {
      var o3 = t3.pop();
      r3.push(o3), t3.push(...o3.mounts);
    }
    return r3;
  }, syncfs(e4, r3) {
    "function" == typeof e4 && (r3 = e4, e4 = false), oe.syncFSRequests++, oe.syncFSRequests > 1 && g(`warning: ${oe.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);
    var t3 = oe.getMounts(oe.root.mount), o3 = 0;
    function n3(e5) {
      return oe.syncFSRequests--, r3(e5);
    }
    function a3(e5) {
      if (e5) return a3.errored ? void 0 : (a3.errored = true, n3(e5));
      ++o3 >= t3.length && n3(null);
    }
    t3.forEach((r4) => {
      if (!r4.type.syncfs) return a3(null);
      r4.type.syncfs(r4, e4, a3);
    });
  }, mount(e4, r3, t3) {
    var o3, n3 = "/" === t3, a3 = !t3;
    if (n3 && oe.root) throw new oe.ErrnoError(10);
    if (!n3 && !a3) {
      var s3 = oe.lookupPath(t3, { follow_mount: false });
      if (t3 = s3.path, o3 = s3.node, oe.isMountpoint(o3)) throw new oe.ErrnoError(10);
      if (!oe.isDir(o3.mode)) throw new oe.ErrnoError(54);
    }
    var i3 = { type: e4, opts: r3, mountpoint: t3, mounts: [] }, l3 = e4.mount(i3);
    return l3.mount = i3, i3.root = l3, n3 ? oe.root = l3 : o3 && (o3.mounted = i3, o3.mount && o3.mount.mounts.push(i3)), l3;
  }, unmount(e4) {
    var r3 = oe.lookupPath(e4, { follow_mount: false });
    if (!oe.isMountpoint(r3.node)) throw new oe.ErrnoError(28);
    var t3 = r3.node, o3 = t3.mounted, n3 = oe.getMounts(o3);
    Object.keys(oe.nameTable).forEach((e5) => {
      for (var r4 = oe.nameTable[e5]; r4; ) {
        var t4 = r4.name_next;
        n3.includes(r4.mount) && oe.destroyNode(r4), r4 = t4;
      }
    }), t3.mounted = null;
    var a3 = t3.mount.mounts.indexOf(o3);
    t3.mount.mounts.splice(a3, 1);
  }, lookup: (e4, r3) => e4.node_ops.lookup(e4, r3), mknod(e4, r3, t3) {
    var o3 = oe.lookupPath(e4, { parent: true }).node, n3 = O.basename(e4);
    if (!n3) throw new oe.ErrnoError(28);
    if ("." === n3 || ".." === n3) throw new oe.ErrnoError(20);
    var a3 = oe.mayCreate(o3, n3);
    if (a3) throw new oe.ErrnoError(a3);
    if (!o3.node_ops.mknod) throw new oe.ErrnoError(63);
    return o3.node_ops.mknod(o3, n3, r3, t3);
  }, statfs: (e4) => oe.statfsNode(oe.lookupPath(e4, { follow: true }).node), statfsStream: (e4) => oe.statfsNode(e4.node), statfsNode(e4) {
    var r3 = { bsize: 4096, frsize: 4096, blocks: 1e6, bfree: 5e5, bavail: 5e5, files: oe.nextInode, ffree: oe.nextInode - 1, fsid: 42, flags: 2, namelen: 255 };
    return e4.node_ops.statfs && Object.assign(r3, e4.node_ops.statfs(e4.mount.opts.root)), r3;
  }, create: (e4, r3 = 438) => (r3 &= 4095, r3 |= 32768, oe.mknod(e4, r3, 0)), mkdir: (e4, r3 = 511) => (r3 &= 1023, r3 |= 16384, oe.mknod(e4, r3, 0)), mkdirTree(e4, r3) {
    var t3 = e4.split("/"), o3 = "";
    for (var n3 of t3) if (n3) {
      (o3 || O.isAbs(e4)) && (o3 += "/"), o3 += n3;
      try {
        oe.mkdir(o3, r3);
      } catch (e5) {
        if (20 != e5.errno) throw e5;
      }
    }
  }, mkdev: (e4, r3, t3) => (void 0 === t3 && (t3 = r3, r3 = 438), r3 |= 8192, oe.mknod(e4, r3, t3)), symlink(e4, r3) {
    if (!U.resolve(e4)) throw new oe.ErrnoError(44);
    var t3 = oe.lookupPath(r3, { parent: true }).node;
    if (!t3) throw new oe.ErrnoError(44);
    var o3 = O.basename(r3), n3 = oe.mayCreate(t3, o3);
    if (n3) throw new oe.ErrnoError(n3);
    if (!t3.node_ops.symlink) throw new oe.ErrnoError(63);
    return t3.node_ops.symlink(t3, o3, e4);
  }, rename(e4, r3) {
    var t3, o3, n3 = O.dirname(e4), a3 = O.dirname(r3), s3 = O.basename(e4), i3 = O.basename(r3);
    if (t3 = oe.lookupPath(e4, { parent: true }).node, o3 = oe.lookupPath(r3, { parent: true }).node, !t3 || !o3) throw new oe.ErrnoError(44);
    if (t3.mount !== o3.mount) throw new oe.ErrnoError(75);
    var l3, d2 = oe.lookupNode(t3, s3), u2 = U.relative(e4, a3);
    if ("." !== u2.charAt(0)) throw new oe.ErrnoError(28);
    if ("." !== (u2 = U.relative(r3, n3)).charAt(0)) throw new oe.ErrnoError(55);
    try {
      l3 = oe.lookupNode(o3, i3);
    } catch (e5) {
    }
    if (d2 !== l3) {
      var c2 = oe.isDir(d2.mode), m2 = oe.mayDelete(t3, s3, c2);
      if (m2) throw new oe.ErrnoError(m2);
      if (m2 = l3 ? oe.mayDelete(o3, i3, c2) : oe.mayCreate(o3, i3)) throw new oe.ErrnoError(m2);
      if (!t3.node_ops.rename) throw new oe.ErrnoError(63);
      if (oe.isMountpoint(d2) || l3 && oe.isMountpoint(l3)) throw new oe.ErrnoError(10);
      if (o3 !== t3 && (m2 = oe.nodePermissions(t3, "w"))) throw new oe.ErrnoError(m2);
      oe.hashRemoveNode(d2);
      try {
        t3.node_ops.rename(d2, o3, i3), d2.parent = o3;
      } catch (e5) {
        throw e5;
      } finally {
        oe.hashAddNode(d2);
      }
    }
  }, rmdir(e4) {
    var r3 = oe.lookupPath(e4, { parent: true }).node, t3 = O.basename(e4), o3 = oe.lookupNode(r3, t3), n3 = oe.mayDelete(r3, t3, true);
    if (n3) throw new oe.ErrnoError(n3);
    if (!r3.node_ops.rmdir) throw new oe.ErrnoError(63);
    if (oe.isMountpoint(o3)) throw new oe.ErrnoError(10);
    r3.node_ops.rmdir(r3, t3), oe.destroyNode(o3);
  }, readdir(e4) {
    var r3 = oe.lookupPath(e4, { follow: true }).node;
    return oe.checkOpExists(r3.node_ops.readdir, 54)(r3);
  }, unlink(e4) {
    var r3 = oe.lookupPath(e4, { parent: true }).node;
    if (!r3) throw new oe.ErrnoError(44);
    var t3 = O.basename(e4), o3 = oe.lookupNode(r3, t3), n3 = oe.mayDelete(r3, t3, false);
    if (n3) throw new oe.ErrnoError(n3);
    if (!r3.node_ops.unlink) throw new oe.ErrnoError(63);
    if (oe.isMountpoint(o3)) throw new oe.ErrnoError(10);
    r3.node_ops.unlink(r3, t3), oe.destroyNode(o3);
  }, readlink(e4) {
    var r3 = oe.lookupPath(e4).node;
    if (!r3) throw new oe.ErrnoError(44);
    if (!r3.node_ops.readlink) throw new oe.ErrnoError(28);
    return r3.node_ops.readlink(r3);
  }, stat(e4, r3) {
    var t3 = oe.lookupPath(e4, { follow: !r3 }).node;
    return oe.checkOpExists(t3.node_ops.getattr, 63)(t3);
  }, fstat(e4) {
    var r3 = oe.getStreamChecked(e4), t3 = r3.node, o3 = r3.stream_ops.getattr, n3 = o3 ? r3 : t3;
    return o3 ??= t3.node_ops.getattr, oe.checkOpExists(o3, 63), o3(n3);
  }, lstat: (e4) => oe.stat(e4, true), doChmod(e4, r3, t3, o3) {
    oe.doSetAttr(e4, r3, { mode: 4095 & t3 | -4096 & r3.mode, ctime: Date.now(), dontFollow: o3 });
  }, chmod(e4, r3, t3) {
    var o3;
    "string" == typeof e4 ? o3 = oe.lookupPath(e4, { follow: !t3 }).node : o3 = e4;
    oe.doChmod(null, o3, r3, t3);
  }, lchmod(e4, r3) {
    oe.chmod(e4, r3, true);
  }, fchmod(e4, r3) {
    var t3 = oe.getStreamChecked(e4);
    oe.doChmod(t3, t3.node, r3, false);
  }, doChown(e4, r3, t3) {
    oe.doSetAttr(e4, r3, { timestamp: Date.now(), dontFollow: t3 });
  }, chown(e4, r3, t3, o3) {
    var n3;
    "string" == typeof e4 ? n3 = oe.lookupPath(e4, { follow: !o3 }).node : n3 = e4;
    oe.doChown(null, n3, o3);
  }, lchown(e4, r3, t3) {
    oe.chown(e4, r3, t3, true);
  }, fchown(e4, r3, t3) {
    var o3 = oe.getStreamChecked(e4);
    oe.doChown(o3, o3.node, false);
  }, doTruncate(e4, r3, t3) {
    if (oe.isDir(r3.mode)) throw new oe.ErrnoError(31);
    if (!oe.isFile(r3.mode)) throw new oe.ErrnoError(28);
    var o3 = oe.nodePermissions(r3, "w");
    if (o3) throw new oe.ErrnoError(o3);
    oe.doSetAttr(e4, r3, { size: t3, timestamp: Date.now() });
  }, truncate(e4, r3) {
    if (r3 < 0) throw new oe.ErrnoError(28);
    var t3;
    "string" == typeof e4 ? t3 = oe.lookupPath(e4, { follow: true }).node : t3 = e4;
    oe.doTruncate(null, t3, r3);
  }, ftruncate(e4, r3) {
    var t3 = oe.getStreamChecked(e4);
    if (r3 < 0 || !(2097155 & t3.flags)) throw new oe.ErrnoError(28);
    oe.doTruncate(t3, t3.node, r3);
  }, utime(e4, r3, t3) {
    var o3 = oe.lookupPath(e4, { follow: true }).node;
    oe.checkOpExists(o3.node_ops.setattr, 63)(o3, { atime: r3, mtime: t3 });
  }, open(e4, r3, o3 = 438) {
    if ("" === e4) throw new oe.ErrnoError(44);
    var n3, a3;
    if (o3 = 64 & (r3 = "string" == typeof r3 ? ((e5) => {
      var r4 = { r: 0, "r+": 2, w: 577, "w+": 578, a: 1089, "a+": 1090 }[e5];
      if (void 0 === r4) throw new Error(`Unknown file open mode: ${e5}`);
      return r4;
    })(r3) : r3) ? 4095 & o3 | 32768 : 0, "object" == typeof e4) n3 = e4;
    else {
      a3 = e4.endsWith("/");
      var s3 = oe.lookupPath(e4, { follow: !(131072 & r3), noent_okay: true });
      n3 = s3.node, e4 = s3.path;
    }
    var i3 = false;
    if (64 & r3) if (n3) {
      if (128 & r3) throw new oe.ErrnoError(20);
    } else {
      if (a3) throw new oe.ErrnoError(31);
      n3 = oe.mknod(e4, 511 | o3, 0), i3 = true;
    }
    if (!n3) throw new oe.ErrnoError(44);
    if (oe.isChrdev(n3.mode) && (r3 &= -513), 65536 & r3 && !oe.isDir(n3.mode)) throw new oe.ErrnoError(54);
    if (!i3) {
      var l3 = oe.mayOpen(n3, r3);
      if (l3) throw new oe.ErrnoError(l3);
    }
    512 & r3 && !i3 && oe.truncate(n3, 0), r3 &= -131713;
    var d2 = oe.createStream({ node: n3, path: oe.getPath(n3), flags: r3, seekable: true, position: 0, stream_ops: n3.stream_ops, ungotten: [], error: false });
    return d2.stream_ops.open && d2.stream_ops.open(d2), i3 && oe.chmod(n3, 511 & o3), !t2.logReadFiles || 1 & r3 || e4 in oe.readFiles || (oe.readFiles[e4] = 1), d2;
  }, close(e4) {
    if (oe.isClosed(e4)) throw new oe.ErrnoError(8);
    e4.getdents && (e4.getdents = null);
    try {
      e4.stream_ops.close && e4.stream_ops.close(e4);
    } catch (e5) {
      throw e5;
    } finally {
      oe.closeStream(e4.fd);
    }
    e4.fd = null;
  }, isClosed: (e4) => null === e4.fd, llseek(e4, r3, t3) {
    if (oe.isClosed(e4)) throw new oe.ErrnoError(8);
    if (!e4.seekable || !e4.stream_ops.llseek) throw new oe.ErrnoError(70);
    if (0 != t3 && 1 != t3 && 2 != t3) throw new oe.ErrnoError(28);
    return e4.position = e4.stream_ops.llseek(e4, r3, t3), e4.ungotten = [], e4.position;
  }, read(e4, r3, t3, o3, n3) {
    if (o3 < 0 || n3 < 0) throw new oe.ErrnoError(28);
    if (oe.isClosed(e4)) throw new oe.ErrnoError(8);
    if (1 == (2097155 & e4.flags)) throw new oe.ErrnoError(8);
    if (oe.isDir(e4.node.mode)) throw new oe.ErrnoError(31);
    if (!e4.stream_ops.read) throw new oe.ErrnoError(28);
    var a3 = void 0 !== n3;
    if (a3) {
      if (!e4.seekable) throw new oe.ErrnoError(70);
    } else n3 = e4.position;
    var s3 = e4.stream_ops.read(e4, r3, t3, o3, n3);
    return a3 || (e4.position += s3), s3;
  }, write(e4, r3, t3, o3, n3, a3) {
    if (o3 < 0 || n3 < 0) throw new oe.ErrnoError(28);
    if (oe.isClosed(e4)) throw new oe.ErrnoError(8);
    if (!(2097155 & e4.flags)) throw new oe.ErrnoError(8);
    if (oe.isDir(e4.node.mode)) throw new oe.ErrnoError(31);
    if (!e4.stream_ops.write) throw new oe.ErrnoError(28);
    e4.seekable && 1024 & e4.flags && oe.llseek(e4, 0, 2);
    var s3 = void 0 !== n3;
    if (s3) {
      if (!e4.seekable) throw new oe.ErrnoError(70);
    } else n3 = e4.position;
    var i3 = e4.stream_ops.write(e4, r3, t3, o3, n3, a3);
    return s3 || (e4.position += i3), i3;
  }, mmap(e4, r3, t3, o3, n3) {
    if (2 & o3 && !(2 & n3) && 2 != (2097155 & e4.flags)) throw new oe.ErrnoError(2);
    if (1 == (2097155 & e4.flags)) throw new oe.ErrnoError(2);
    if (!e4.stream_ops.mmap) throw new oe.ErrnoError(43);
    if (!r3) throw new oe.ErrnoError(28);
    return e4.stream_ops.mmap(e4, r3, t3, o3, n3);
  }, msync: (e4, r3, t3, o3, n3) => e4.stream_ops.msync ? e4.stream_ops.msync(e4, r3, t3, o3, n3) : 0, ioctl(e4, r3, t3) {
    if (!e4.stream_ops.ioctl) throw new oe.ErrnoError(59);
    return e4.stream_ops.ioctl(e4, r3, t3);
  }, readFile(e4, r3 = {}) {
    if (r3.flags = r3.flags || 0, r3.encoding = r3.encoding || "binary", "utf8" !== r3.encoding && "binary" !== r3.encoding) throw new Error(`Invalid encoding type "${r3.encoding}"`);
    var t3 = oe.open(e4, r3.flags), o3 = oe.stat(e4).size, n3 = new Uint8Array(o3);
    return oe.read(t3, n3, 0, o3, 0), "utf8" === r3.encoding && (n3 = W(n3)), oe.close(t3), n3;
  }, writeFile(e4, r3, t3 = {}) {
    t3.flags = t3.flags || 577;
    var o3 = oe.open(e4, t3.flags, t3.mode);
    if ("string" == typeof r3 && (r3 = new Uint8Array(G(r3))), !ArrayBuffer.isView(r3)) throw new Error("Unsupported data type");
    oe.write(o3, r3, 0, r3.byteLength, void 0, t3.canOwn), oe.close(o3);
  }, cwd: () => oe.currentPath, chdir(e4) {
    var r3 = oe.lookupPath(e4, { follow: true });
    if (null === r3.node) throw new oe.ErrnoError(44);
    if (!oe.isDir(r3.node.mode)) throw new oe.ErrnoError(54);
    var t3 = oe.nodePermissions(r3.node, "x");
    if (t3) throw new oe.ErrnoError(t3);
    oe.currentPath = r3.path;
  }, createDefaultDirectories() {
    oe.mkdir("/tmp"), oe.mkdir("/home"), oe.mkdir("/home/web_user");
  }, createDefaultDevices() {
    oe.mkdir("/dev"), oe.registerDevice(oe.makedev(1, 3), { read: () => 0, write: (e5, r4, t4, o3, n3) => o3, llseek: () => 0 }), oe.mkdev("/dev/null", oe.makedev(1, 3)), Y.register(oe.makedev(5, 0), Y.default_tty_ops), Y.register(oe.makedev(6, 0), Y.default_tty1_ops), oe.mkdev("/dev/tty", oe.makedev(5, 0)), oe.mkdev("/dev/tty1", oe.makedev(6, 0));
    var e4 = new Uint8Array(1024), r3 = 0, t3 = () => (0 === r3 && ($2(e4), r3 = e4.byteLength), e4[--r3]);
    oe.createDevice("/dev", "random", t3), oe.createDevice("/dev", "urandom", t3), oe.mkdir("/dev/shm"), oe.mkdir("/dev/shm/tmp");
  }, createSpecialDirectories() {
    oe.mkdir("/proc");
    var e4 = oe.mkdir("/proc/self");
    oe.mkdir("/proc/self/fd"), oe.mount({ mount() {
      var r3 = oe.createNode(e4, "fd", 16895, 73);
      return r3.stream_ops = { llseek: J.stream_ops.llseek }, r3.node_ops = { lookup(e5, r4) {
        var t3 = +r4, o3 = oe.getStreamChecked(t3), n3 = { parent: null, mount: { mountpoint: "fake" }, node_ops: { readlink: () => o3.path }, id: t3 + 1 };
        return n3.parent = n3, n3;
      }, readdir: () => Array.from(oe.streams.entries()).filter(([e5, r4]) => r4).map(([e5, r4]) => e5.toString()) }, r3;
    } }, {}, "/proc/self/fd");
  }, createStandardStreams(e4, r3, t3) {
    e4 ? oe.createDevice("/dev", "stdin", e4) : oe.symlink("/dev/tty", "/dev/stdin"), r3 ? oe.createDevice("/dev", "stdout", null, r3) : oe.symlink("/dev/tty", "/dev/stdout"), t3 ? oe.createDevice("/dev", "stderr", null, t3) : oe.symlink("/dev/tty1", "/dev/stderr"), oe.open("/dev/stdin", 0), oe.open("/dev/stdout", 1), oe.open("/dev/stderr", 1);
  }, staticInit() {
    oe.nameTable = new Array(4096), oe.mount(J, {}, "/"), oe.createDefaultDirectories(), oe.createDefaultDevices(), oe.createSpecialDirectories(), oe.filesystems = { MEMFS: J };
  }, init(e4, r3, o3) {
    oe.initialized = true, e4 ??= t2.stdin, r3 ??= t2.stdout, o3 ??= t2.stderr, oe.createStandardStreams(e4, r3, o3);
  }, quit() {
    for (var e4 of (oe.initialized = false, oe.streams)) e4 && oe.close(e4);
  }, findObject(e4, r3) {
    var t3 = oe.analyzePath(e4, r3);
    return t3.exists ? t3.object : null;
  }, analyzePath(e4, r3) {
    try {
      e4 = (o3 = oe.lookupPath(e4, { follow: !r3 })).path;
    } catch (e5) {
    }
    var t3 = { isRoot: false, exists: false, error: 0, name: null, path: null, object: null, parentExists: false, parentPath: null, parentObject: null };
    try {
      var o3 = oe.lookupPath(e4, { parent: true });
      t3.parentExists = true, t3.parentPath = o3.path, t3.parentObject = o3.node, t3.name = O.basename(e4), o3 = oe.lookupPath(e4, { follow: !r3 }), t3.exists = true, t3.path = o3.path, t3.object = o3.node, t3.name = o3.node.name, t3.isRoot = "/" === o3.path;
    } catch (e5) {
      t3.error = e5.errno;
    }
    return t3;
  }, createPath(e4, r3, t3, o3) {
    e4 = "string" == typeof e4 ? e4 : oe.getPath(e4);
    for (var n3 = r3.split("/").reverse(); n3.length; ) {
      var a3 = n3.pop();
      if (a3) {
        var s3 = O.join2(e4, a3);
        try {
          oe.mkdir(s3);
        } catch (e5) {
          if (20 != e5.errno) throw e5;
        }
        e4 = s3;
      }
    }
    return s3;
  }, createFile(e4, r3, t3, o3, n3) {
    var a3 = O.join2("string" == typeof e4 ? e4 : oe.getPath(e4), r3), s3 = Q(o3, n3);
    return oe.create(a3, s3);
  }, createDataFile(e4, r3, t3, o3, n3, a3) {
    var s3 = r3;
    e4 && (e4 = "string" == typeof e4 ? e4 : oe.getPath(e4), s3 = r3 ? O.join2(e4, r3) : e4);
    var i3 = Q(o3, n3), l3 = oe.create(s3, i3);
    if (t3) {
      if ("string" == typeof t3) {
        for (var d2 = new Array(t3.length), u2 = 0, c2 = t3.length; u2 < c2; ++u2) d2[u2] = t3.charCodeAt(u2);
        t3 = d2;
      }
      oe.chmod(l3, 146 | i3);
      var m2 = oe.open(l3, 577);
      oe.write(m2, t3, 0, t3.length, 0, a3), oe.close(m2), oe.chmod(l3, i3);
    }
  }, createDevice(e4, r3, t3, o3) {
    var n3 = O.join2("string" == typeof e4 ? e4 : oe.getPath(e4), r3), a3 = Q(!!t3, !!o3);
    oe.createDevice.major ??= 64;
    var s3 = oe.makedev(oe.createDevice.major++, 0);
    return oe.registerDevice(s3, { open(e5) {
      e5.seekable = false;
    }, close(e5) {
      o3?.buffer?.length && o3(10);
    }, read(e5, r4, o4, n4, a4) {
      for (var s4 = 0, i3 = 0; i3 < n4; i3++) {
        var l3;
        try {
          l3 = t3();
        } catch (e6) {
          throw new oe.ErrnoError(29);
        }
        if (void 0 === l3 && 0 === s4) throw new oe.ErrnoError(6);
        if (null == l3) break;
        s4++, r4[o4 + i3] = l3;
      }
      return s4 && (e5.node.atime = Date.now()), s4;
    }, write(e5, r4, t4, n4, a4) {
      for (var s4 = 0; s4 < n4; s4++) try {
        o3(r4[t4 + s4]);
      } catch (e6) {
        throw new oe.ErrnoError(29);
      }
      return n4 && (e5.node.mtime = e5.node.ctime = Date.now()), s4;
    } }), oe.mkdev(n3, a3, s3);
  }, forceLoadFile(e4) {
    if (e4.isDevice || e4.isFolder || e4.link || e4.contents) return true;
    if ("undefined" != typeof XMLHttpRequest) throw new Error("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");
    try {
      e4.contents = (void 0)(e4.url);
    } catch (e5) {
      throw new oe.ErrnoError(29);
    }
  }, createLazyFile(e4, r3, t3, o3, n3) {
    if ("undefined" != typeof XMLHttpRequest) throw "Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc";
    var a3 = { isDevice: false, url: t3 }, s3 = oe.createFile(e4, r3, a3, o3, n3);
    a3.contents ? s3.contents = a3.contents : a3.url && (s3.contents = null, s3.url = a3.url), Object.defineProperties(s3, { usedBytes: { get: function() {
      return this.contents.length;
    } } });
    var i3 = {};
    function l3(e5, r4, t4, o4, n4) {
      var a4 = e5.node.contents;
      if (n4 >= a4.length) return 0;
      var s4 = Math.min(a4.length - n4, o4);
      if (a4.slice) for (var i4 = 0; i4 < s4; i4++) r4[t4 + i4] = a4[n4 + i4];
      else for (i4 = 0; i4 < s4; i4++) r4[t4 + i4] = a4.get(n4 + i4);
      return s4;
    }
    return Object.keys(s3.stream_ops).forEach((e5) => {
      var r4 = s3.stream_ops[e5];
      i3[e5] = (...e6) => (oe.forceLoadFile(s3), r4(...e6));
    }), i3.read = (e5, r4, t4, o4, n4) => (oe.forceLoadFile(s3), l3(e5, r4, t4, o4, n4)), i3.mmap = (e5, r4, t4, o4, n4) => {
      oe.forceLoadFile(s3);
      var a4 = K();
      if (!a4) throw new oe.ErrnoError(48);
      return l3(e5, u, a4, r4, t4), { ptr: a4, allocated: true };
    }, s3.stream_ops = i3, s3;
  } }, ne = (e4, r3, t3) => e4 ? W(c, e4, r3, t3) : "", ae = { DEFAULT_POLLMASK: 5, calculateAt(e4, r3, t3) {
    if (O.isAbs(r3)) return r3;
    var o3;
    -100 === e4 ? o3 = oe.cwd() : o3 = ae.getStreamFromFD(e4).path;
    if (0 == r3.length) {
      if (!t3) throw new oe.ErrnoError(44);
      return o3;
    }
    return o3 + "/" + r3;
  }, writeStat(e4, r3) {
    D(_2, e4 >> 2, r3.dev), D(_2, e4 + 4 >> 2, r3.mode), D(_2, e4 + 8 >> 2, r3.nlink), D(_2, e4 + 12 >> 2, r3.uid), D(_2, e4 + 16 >> 2, r3.gid), D(_2, e4 + 20 >> 2, r3.rdev), D(p2, e4 + 24 >> 3, BigInt(r3.size)), D(f2, e4 + 32 >> 2, 4096), D(f2, e4 + 36 >> 2, r3.blocks);
    var t3 = r3.atime.getTime(), o3 = r3.mtime.getTime(), n3 = r3.ctime.getTime();
    return D(p2, e4 + 40 >> 3, BigInt(Math.floor(t3 / 1e3))), D(_2, e4 + 48 >> 2, t3 % 1e3 * 1e3 * 1e3), D(p2, e4 + 56 >> 3, BigInt(Math.floor(o3 / 1e3))), D(_2, e4 + 64 >> 2, o3 % 1e3 * 1e3 * 1e3), D(p2, e4 + 72 >> 3, BigInt(Math.floor(n3 / 1e3))), D(_2, e4 + 80 >> 2, n3 % 1e3 * 1e3 * 1e3), D(p2, e4 + 88 >> 3, BigInt(r3.ino)), 0;
  }, writeStatFs(e4, r3) {
    D(_2, e4 + 4 >> 2, r3.bsize), D(_2, e4 + 60 >> 2, r3.bsize), D(p2, e4 + 8 >> 3, BigInt(r3.blocks)), D(p2, e4 + 16 >> 3, BigInt(r3.bfree)), D(p2, e4 + 24 >> 3, BigInt(r3.bavail)), D(p2, e4 + 32 >> 3, BigInt(r3.files)), D(p2, e4 + 40 >> 3, BigInt(r3.ffree)), D(_2, e4 + 48 >> 2, r3.fsid), D(_2, e4 + 64 >> 2, r3.flags), D(_2, e4 + 56 >> 2, r3.namelen);
  }, doMsync(e4, r3, t3, o3, n3) {
    if (!oe.isFile(r3.node.mode)) throw new oe.ErrnoError(43);
    if (2 & o3) return 0;
    var a3 = c.slice(e4, e4 + t3);
    oe.msync(r3, a3, n3, t3, o3);
  }, getStreamFromFD: (e4) => oe.getStreamChecked(e4), varargs: void 0, getStr: (e4) => ne(e4) };
  var se = (e4, r3, t3) => X(e4, c, r3, t3);
  var ie = (e4, r3) => Math.ceil(e4 / r3) * r3, le = (e4) => {
    var r3 = (e4 - d.buffer.byteLength + 65535) / 65536 | 0;
    try {
      return d.grow(r3), A2(), 1;
    } catch (e5) {
    }
  }, de = {}, ue = () => {
    if (!ue.strings) {
      var e4 = { USER: "web_user", LOGNAME: "web_user", PATH: "/", PWD: "/", HOME: "/home/web_user", LANG: ("object" == typeof navigator && navigator.language || "C").replace("-", "_") + ".UTF-8", _: o2 || "./this.program" };
      for (var r3 in de) void 0 === de[r3] ? delete e4[r3] : e4[r3] = de[r3];
      var t3 = [];
      for (var r3 in e4) t3.push(`${r3}=${e4[r3]}`);
      ue.strings = t3;
    }
    return ue.strings;
  };
  var ce, me, fe, _e;
  if (oe.createPreloadedFile = (e4, r3, t3, o3, n3, a3, s3, i3, l3, d2) => {
    te(e4, r3, t3, o3, n3, i3, l3, d2).then(a3).catch(s3);
  }, oe.preloadFile = te, oe.staticInit(), t2.noExitRuntime && t2.noExitRuntime, t2.preloadPlugins && (re = t2.preloadPlugins), t2.print && (v = t2.print), t2.printErr && (g = t2.printErr), t2.wasmBinary && (s2 = t2.wasmBinary), t2.arguments && t2.arguments, t2.thisProgram && (o2 = t2.thisProgram), t2.preInit) for ("function" == typeof t2.preInit && (t2.preInit = [t2.preInit]); t2.preInit.length > 0; ) t2.preInit.shift()();
  t2.wasmMemory = d, t2.setValue = function(e4, r3, t3 = "i8") {
    switch (t3.endsWith("*") && (t3 = "*"), t3) {
      case "i1":
      case "i8":
        D(u, e4, r3);
        break;
      case "i16":
        D(m, e4 >> 1, r3);
        break;
      case "i32":
        D(f2, e4 >> 2, r3);
        break;
      case "i64":
        D(p2, e4 >> 3, BigInt(r3));
        break;
      case "float":
        D(w, e4 >> 2, r3);
        break;
      case "double":
        D(h2, e4 >> 3, r3);
        break;
      case "*":
        D(_2, e4 >> 2, r3);
        break;
      default:
        x(`invalid type for setValue: ${t3}`);
    }
  }, t2.getValue = function(e4, r3 = "i8") {
    switch (r3.endsWith("*") && (r3 = "*"), r3) {
      case "i1":
      case "i8":
        return b(u, e4);
      case "i16":
        return b(m, e4 >> 1);
      case "i32":
        return b(f2, e4 >> 2);
      case "i64":
        return b(p2, e4 >> 3);
      case "float":
        return b(w, e4 >> 2);
      case "double":
        return b(h2, e4 >> 3);
      case "*":
        return b(_2, e4 >> 2);
      default:
        x(`invalid type for getValue: ${r3}`);
    }
  }, t2.UTF8ToString = ne, t2.stringToUTF8 = se, t2.lengthBytesUTF8 = V, t2.FS = oe;
  var we, he = { e: function(e4, r3, t3) {
    ae.varargs = t3;
    try {
      var o3 = ae.getStreamFromFD(e4);
      switch (r3) {
        case 0:
          if ((n3 = I()) < 0) return -28;
          for (; oe.streams[n3]; ) n3++;
          return oe.dupStream(o3, n3).fd;
        case 1:
        case 2:
        case 13:
        case 14:
          return 0;
        case 3:
          return o3.flags;
        case 4:
          var n3 = I();
          return o3.flags |= n3, 0;
        case 12:
          n3 = L2();
          return D(m, n3 + 0 >> 1, 2), 0;
      }
      return -28;
    } catch (e5) {
      if (void 0 === oe || "ErrnoError" !== e5.name) throw e5;
      return -e5.errno;
    }
  }, k: function(e4, r3, t3) {
    ae.varargs = t3;
    try {
      var o3 = ae.getStreamFromFD(e4);
      switch (r3) {
        case 21509:
        case 21510:
        case 21511:
        case 21512:
        case 21524:
        case 21515:
          return o3.tty ? 0 : -59;
        case 21505:
          if (!o3.tty) return -59;
          if (o3.tty.ops.ioctl_tcgets) {
            var n3 = o3.tty.ops.ioctl_tcgets(o3), a3 = L2();
            D(f2, a3 >> 2, n3.c_iflag || 0), D(f2, a3 + 4 >> 2, n3.c_oflag || 0), D(f2, a3 + 8 >> 2, n3.c_cflag || 0), D(f2, a3 + 12 >> 2, n3.c_lflag || 0);
            for (var s3 = 0; s3 < 32; s3++) D(u, a3 + s3 + 17, n3.c_cc[s3] || 0);
            return 0;
          }
          return 0;
        case 21506:
        case 21507:
        case 21508:
          if (!o3.tty) return -59;
          if (o3.tty.ops.ioctl_tcsets) {
            a3 = L2();
            var i3 = b(f2, a3 >> 2), l3 = b(f2, a3 + 4 >> 2), d2 = b(f2, a3 + 8 >> 2), c2 = b(f2, a3 + 12 >> 2), _3 = [];
            for (s3 = 0; s3 < 32; s3++) _3.push(b(u, a3 + s3 + 17));
            return o3.tty.ops.ioctl_tcsets(o3.tty, r3, { c_iflag: i3, c_oflag: l3, c_cflag: d2, c_lflag: c2, c_cc: _3 });
          }
          return 0;
        case 21519:
          if (!o3.tty) return -59;
          a3 = L2();
          return D(f2, a3 >> 2, 0), 0;
        case 21520:
          return o3.tty ? -28 : -59;
        case 21537:
        case 21531:
          a3 = L2();
          return oe.ioctl(o3, r3, a3);
        case 21523:
          if (!o3.tty) return -59;
          if (o3.tty.ops.ioctl_tiocgwinsz) {
            var w2 = o3.tty.ops.ioctl_tiocgwinsz(o3.tty);
            a3 = L2();
            D(m, a3 >> 1, w2[0]), D(m, a3 + 2 >> 1, w2[1]);
          }
          return 0;
        default:
          return -28;
      }
    } catch (e5) {
      if (void 0 === oe || "ErrnoError" !== e5.name) throw e5;
      return -e5.errno;
    }
  }, m: function(e4, r3, t3, o3) {
    ae.varargs = o3;
    try {
      r3 = ae.getStr(r3), r3 = ae.calculateAt(e4, r3);
      var n3 = o3 ? I() : 0;
      return oe.open(r3, t3, n3).fd;
    } catch (e5) {
      if (void 0 === oe || "ErrnoError" !== e5.name) throw e5;
      return -e5.errno;
    }
  }, f: function(e4, r3, t3, o3) {
    try {
      if (r3 = ae.getStr(r3), r3 = ae.calculateAt(e4, r3), o3 <= 0) return -28;
      var n3 = oe.readlink(r3), a3 = Math.min(o3, V(n3)), s3 = b(u, t3 + a3);
      return se(n3, t3, o3 + 1), D(u, t3 + a3, s3), a3;
    } catch (e5) {
      if (void 0 === oe || "ErrnoError" !== e5.name) throw e5;
      return -e5.errno;
    }
  }, b: function() {
    x("alignment fault");
  }, l: (e4) => {
    var r3 = c.length, t3 = 134217728;
    if ((e4 >>>= 0) > t3) return false;
    for (var o3 = 1; o3 <= 4; o3 *= 2) {
      var n3 = r3 * (1 + 0.2 / o3);
      n3 = Math.min(n3, e4 + 100663296);
      var a3 = Math.min(t3, ie(Math.max(e4, n3), 65536));
      if (le(a3)) return true;
    }
    return false;
  }, h: (e4, r3) => {
    var t3 = 0, o3 = 0;
    for (var n3 of ue()) {
      var a3 = r3 + t3;
      D(_2, e4 + o3 >> 2, a3), t3 += se(n3, a3, 1 / 0) + 1, o3 += 4;
    }
    return 0;
  }, i: (e4, r3) => {
    var t3 = ue();
    D(_2, e4 >> 2, t3.length);
    var o3 = 0;
    for (var n3 of t3) o3 += V(n3) + 1;
    return D(_2, r3 >> 2, o3), 0;
  }, c: function(e4) {
    try {
      var r3 = ae.getStreamFromFD(e4);
      return oe.close(r3), 0;
    } catch (e5) {
      if (void 0 === oe || "ErrnoError" !== e5.name) throw e5;
      return e5.errno;
    }
  }, j: function(e4, r3, t3, o3) {
    try {
      var n3 = ((e5, r4, t4, o4) => {
        for (var n4 = 0, a3 = 0; a3 < t4; a3++) {
          var s3 = b(_2, r4 >> 2), i3 = b(_2, r4 + 4 >> 2);
          r4 += 8;
          var l3 = oe.read(e5, u, s3, i3, o4);
          if (l3 < 0) return -1;
          if (n4 += l3, l3 < i3) break;
        }
        return n4;
      })(ae.getStreamFromFD(e4), r3, t3);
      return D(_2, o3 >> 2, n3), 0;
    } catch (e5) {
      if (void 0 === oe || "ErrnoError" !== e5.name) throw e5;
      return e5.errno;
    }
  }, g: function(e4, r3, t3, o3) {
    var n3;
    r3 = (n3 = r3) < -9007199254740992 || n3 > 9007199254740992 ? NaN : Number(n3);
    try {
      if (isNaN(r3)) return 61;
      var a3 = ae.getStreamFromFD(e4);
      return oe.llseek(a3, r3, t3), D(p2, o3 >> 3, BigInt(a3.position)), a3.getdents && 0 === r3 && 0 === t3 && (a3.getdents = null), 0;
    } catch (e5) {
      if (void 0 === oe || "ErrnoError" !== e5.name) throw e5;
      return e5.errno;
    }
  }, d: function(e4, r3, t3, o3) {
    try {
      var n3 = ((e5, r4, t4, o4) => {
        for (var n4 = 0, a3 = 0; a3 < t4; a3++) {
          var s3 = b(_2, r4 >> 2), i3 = b(_2, r4 + 4 >> 2);
          r4 += 8;
          var l3 = oe.write(e5, u, s3, i3, o4);
          if (l3 < 0) return -1;
          if (n4 += l3, l3 < i3) break;
        }
        return n4;
      })(ae.getStreamFromFD(e4), r3, t3);
      return D(_2, o3 >> 2, n3), 0;
    } catch (e5) {
      if (void 0 === oe || "ErrnoError" !== e5.name) throw e5;
      return e5.errno;
    }
  }, a: function() {
    x("segmentation fault");
  } };
  function pe() {
    var e4;
    _e(), 0 == (e4 = ce()) && (e4 += 4), D(_2, e4 >> 2, 34821223), D(_2, e4 + 4 >> 2, 2310721022);
  }
  return we = await (async function() {
    function e4(e5, r4) {
      return we = e5.exports, d = we.n, t2.wasmMemory = d, A2(), (function(e6) {
        t2._swe_degnorm = e6.p, t2._swe_vis_limit_mag = e6.q, t2._swe_revjul = e6.r, t2._swe_set_topo = e6.s, t2._swe_deltat_ex = e6.t, t2._swe_calc = e6.u, t2._swe_fixstar = e6.v, t2._swe_azalt = e6.w, t2._swe_pheno_ut = e6.x, t2._swe_fixstar_mag = e6.y, t2._swe_topo_arcus_visionis = e6.z, t2._swe_heliacal_angle = e6.A, t2._swe_heliacal_pheno_ut = e6.B, t2._swe_heliacal_ut = e6.C, t2._swe_get_planet_name = e6.D, t2._swe_rise_trans = e6.E, t2._swe_calc_ut = e6.F, t2._swe_houses = e6.G, t2._swe_sidtime0 = e6.H, t2._swe_houses_armc_ex2 = e6.I, t2._swe_difdeg2n = e6.J, t2._swe_houses_ex = e6.K, t2._swe_houses_ex2 = e6.L, t2._swe_set_sid_mode = e6.M, t2._swe_get_ayanamsa_ex = e6.N, t2._swe_houses_armc = e6.O, t2._swe_cotrans = e6.P, t2._swe_radnorm = e6.Q, t2._swe_house_name = e6.R, t2._swe_house_pos = e6.S, t2._swe_sol_eclipse_where = e6.T, t2._swe_sidtime = e6.U, t2._swe_refrac_extended = e6.V, t2._swe_lun_occult_where = e6.W, t2._swe_sol_eclipse_how = e6.X, t2._swe_sol_eclipse_when_glob = e6.Y, t2._swe_lun_occult_when_glob = e6.Z, t2._swe_sol_eclipse_when_loc = e6._, t2._swe_lun_occult_when_loc = e6.$, t2._swe_azalt_rev = e6.aa, t2._swe_refrac = e6.ba, t2._swe_set_lapse_rate = e6.ca, t2._swe_lun_eclipse_how = e6.da, t2._swe_lun_eclipse_when = e6.ea, t2._swe_lun_eclipse_when_loc = e6.fa, t2._swe_rise_trans_true_hor = e6.ga, t2._swe_pheno = e6.ha, t2._swe_nod_aps = e6.ia, t2._swe_nod_aps_ut = e6.ja, t2._swe_get_orbital_elements = e6.ka, t2._swe_orbit_max_min_true_distance = e6.la, t2._swe_gauquelin_sector = e6.ma, t2._swe_version = e6.na, t2._swe_get_library_path = e6.oa, t2._swe_set_tid_acc = e6.pa, t2._free = e6.qa, t2._swe_set_ephe_path = e6.ra, t2._swe_difrad2n = e6.sa, t2._swe_close = e6.ta, t2._swe_set_jpl_file = e6.ua, t2._swe_get_ayanamsa_ex_ut = e6.va, t2._swe_get_ayanamsa = e6.wa, t2._swe_get_ayanamsa_ut = e6.xa, t2._swe_fixstar2 = e6.ya, t2._swe_fixstar2_ut = e6.za, t2._swe_fixstar2_mag = e6.Aa, t2._malloc = e6.Ba, t2._swe_get_ayanamsa_name = e6.Ca, t2._swe_time_equ = e6.Da, t2._swe_lmt_to_lat = e6.Ea, t2._swe_lat_to_lmt = e6.Fa, t2._swe_fixstar_ut = e6.Ga, t2._swe_calc_pctr = e6.Ha, t2._swe_get_current_file_data = e6.Ia, t2._swe_solcross = e6.Ja, t2._swe_solcross_ut = e6.Ka, t2._swe_mooncross = e6.La, t2._swe_mooncross_ut = e6.Ma, t2._swe_mooncross_node = e6.Na, t2._swe_mooncross_node_ut = e6.Oa, t2._swe_helio_cross = e6.Pa, t2._swe_helio_cross_ut = e6.Qa, t2._swe_date_conversion = e6.Ra, t2._swe_julday = e6.Sa, t2._swe_utc_time_zone = e6.Ta, t2._swe_utc_to_jd = e6.Ua, t2._swe_jdet_to_utc = e6.Va, t2._swe_jdut1_to_utc = e6.Wa, t2._swe_deg_midp = e6.Xa, t2._swe_rad_midp = e6.Ya, t2._swe_cotrans_sp = e6.Za, t2._swe_deltat = e6._a, t2._swe_get_tid_acc = e6.$a, t2._swe_set_delta_t_userdef = e6.ab, t2._swe_set_interpolate_nut = e6.bb, t2._swe_csnorm = e6.cb, t2._swe_difcsn = e6.db, t2._swe_difdegn = e6.eb, t2._swe_difcs2n = e6.fb, t2._swe_csroundsec = e6.gb, t2._swe_d2l = e6.hb, t2._swe_day_of_week = e6.ib, t2._swe_cs2timestr = e6.jb, t2._swe_cs2lonlatstr = e6.kb, t2._swe_cs2degstr = e6.lb, t2._swe_split_deg = e6.mb, t2._swe_set_astro_models = e6.nb, t2._swe_get_astro_models = e6.ob, ce = e6.pb, me = e6.qb, fe = e6.rb, _e = e6.sb;
      })(we), we;
    }
    var r3 = { a: he };
    return t2.instantiateWasm ? new Promise((o3, n3) => {
      t2.instantiateWasm(r3, (r4, t3) => {
        o3(e4(r4));
      });
    }) : (S3 ??= P(), (function(r4) {
      return e4(r4.instance);
    })(await N(s2, S3, r3)));
  })(), (function e4() {
    function r3() {
      t2.calledRun = true, y || (F = true, E3(), t2.noFSInit || oe.initialized || oe.init(), we.o(), oe.ignorePermissions = false, i2?.(t2), t2.onRuntimeInitialized?.(), (function() {
        if (E3(), t2.postRun) for ("function" == typeof t2.postRun && (t2.postRun = [t2.postRun]); t2.postRun.length; ) C(t2.postRun.shift());
        B(R);
      })());
    }
    Z > 0 ? ee = e4 : (pe(), (function() {
      if (t2.preRun) for ("function" == typeof t2.preRun && (t2.preRun = [t2.preRun]); t2.preRun.length; ) z(t2.preRun.shift());
      B(j);
    })(), Z > 0 ? ee = e4 : (t2.setStatus ? (t2.setStatus("Running..."), setTimeout(() => {
      setTimeout(() => t2.setStatus(""), 1), r3();
    }, 1)) : r3(), E3()));
  })(), F ? t2 : new Promise((e4, r3) => {
    i2 = e4, l2 = r3;
  });
}
var init_swisseph = __esm({
  "wasm/swisseph.js"() {
  }
});

