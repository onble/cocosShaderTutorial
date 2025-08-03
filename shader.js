/**
 * 创建一个着色器并编译它。
 * @param {WebGLRenderingContext} gl - WebGL 渲染上下文。
 * @param {number} type - 着色器类型（例如 gl.VERTEX_SHADER 或 gl.FRAGMENT_SHADER）。
 * @param {string} score - 着色器的源代码文本。
 * @returns {WebGLShader|null} 如果编译成功，返回着色器对象；否则返回 null 并打印错误信息。
 */
function createShader(gl, type, score) {
    /** 着色器 */
    const shader = gl.createShader(type);
    // 将着色器文本关联到着色器
    gl.shaderSource(shader, score);
    // 编译着色器文本
    gl.compileShader(shader);
    /** 编译是否成功 */
    const success = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
    if (success) {
        return shader;
    }

    // 如果失败，则打印错误信息
    console.log(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
}

/**
 * 创建一个 WebGL 程序并链接顶点着色器和片段着色器。
 * 如果链接成功，返回程序对象；否则打印错误日志并删除程序。
 *
 * @param {WebGLRenderingContext} gl - WebGL 渲染上下文。
 * @param {WebGLShader} vertexShader - 顶点着色器对象。
 * @param {WebGLShader} fragmentShader - 片段着色器对象。
 * @returns {WebGLProgram | undefined} 如果链接成功，返回 WebGL 程序对象；否则返回 undefined。
 */
function createProgram(gl, vertexShader, fragmentShader) {
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    const success = gl.getProgramParameter(program, gl.LINK_STATUS);
    if (success) {
        return program;
    }

    console.log(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
}

function main() {
    const images = ["logo.png", "close-icon.png"];
    const dataList = [];
    let index = 0;
    for (let i = 0; i < images.length; i++) {
        const image = new Image();
        dataList.push(image);
        image.src = images[i];
        image.onload = function () {
            index++;
            if (index >= images.length) {
                render(dataList);
            }
        };
    }
}

function render(images) {
    const canvas = document.createElement("canvas");
    document.getElementsByTagName("body")[0].appendChild(canvas);
    canvas.width = 400;
    canvas.height = 300;

    const gl = canvas.getContext("webgl");
    if (!gl) {
        console.log("There is no gl object");
        return;
    }

    // 编辑顶点着色器
    // 1.定义着色器文本。 gl支持将文本转译成着色器
    /** 顶点着色器文本 */
    const vertexSource = `
    attribute vec2 a_position;
    attribute vec2 a_uv;
    attribute vec4 a_color;

    varying vec4 v_color;
    varying vec2 v_uv;

    void main(){
        v_uv = a_uv;
        v_color = a_color;
        gl_Position = vec4(a_position, 0.0, 1.0);
    }
    `;

    /** 顶点着色器 */
    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexSource);

    /** 三角形数据 */
    // const positions = [
    //     // 1
    //     0, 0,
    //     // 2
    //     0.7, 0,
    //     // 3
    //     0, 0.5,
    //     //4
    //     0.7, 0.5,
    // ];

    const vertexPosUv = [
        // 1
        -0.5, -0.7, 0, 0,
        // 2
        0.5, -0.7, 1, 0,
        // 3
        -0.5, 0.7, 0, 1,
        //4
        0.5, 0.7, 1, 1,
    ];

    const colors = [
        // 1
        255, 0, 0, 255,
        // 2
        0, 255, 0, 255,
        // 3
        0, 0, 255, 255,
        // 4
        255, 127, 0, 255,
    ];

    gl.enable(gl.CULL_FACE);

    // const arrayBuffer = new ArrayBuffer(positions.length * Float32Array.BYTES_PER_ELEMENT + colors.length);
    // const positionBuffer = new Float32Array(arrayBuffer);
    // const colorBuffer = new Uint8Array(arrayBuffer);

    // let offest = 0;
    // for (let i = 0; i < positions.length; i += 2) {
    //     positionBuffer[offest] = positions[i];
    //     positionBuffer[offest + 1] = positions[i + 1];
    //     offest += 3;
    // }

    // offest = 8;
    // for (let i = 0; i < colors.length; i += 4) {
    //     colorBuffer[offest] = colors[i];
    //     colorBuffer[offest + 1] = colors[i + 1];
    //     colorBuffer[offest + 2] = colors[i + 2];
    //     colorBuffer[offest + 3] = colors[i + 3];
    //     offest += 12;
    // }

    /**
     * 顶点缓存对象
     * 在顶点着色器阶段会在GPU上创建内存存储我们的顶点数据，
     * 而顶点缓冲对象就是为了管理这个内存。
     * 它会在GPU内存中存储大量的顶点，
     * 使用这个缓冲对象的好吃是我们可以一次性的发送一大批数据到显卡上，而不是每个顶点发送一次。
     * (从CUP把数据发送到GPU这个过程是比较慢的,所以只要有可能我们都尽量尝试一次性发送尽可能多的数据。
     * 当然这个数据发送到了GPU内存中之后，顶点着色器几乎能够立即访问到这些顶点，速度是非常快的。)
     */
    const vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertexPosUv), gl.STATIC_DRAW);
    // gl.bufferData(gl.ARRAY_BUFFER, arrayBuffer, gl.STATIC_DRAW);

    const colorBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(colors), gl.STATIC_DRAW);

    /** 索引复用 */
    const indices = [0, 1, 2, 2, 1, 3];
    /** 索引缓冲 */
    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(indices), gl.STATIC_DRAW);

    /** 片元着色器文本 */
    const fragmentScoure = `
    precision mediump float;

    // uniform vec4 u_color;
    uniform sampler2D u_image0;
    uniform sampler2D u_image1;

    varying vec2 v_uv;
    varying vec4 v_color;

    void main (){
        vec4 tex1 = texture2D(u_image0, v_uv);
        vec4 tex2 = texture2D(u_image1, v_uv);
        gl_FragColor = tex1 * tex2 * v_color;
    }
    `;

    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentScoure);
    const program = createProgram(gl, vertexShader, fragmentShader);

    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);

    const positionAttributeLocation = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(positionAttributeLocation);
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 16, 0);

    const uvAttributeLocation = gl.getAttribLocation(program, "a_uv");
    gl.enableVertexAttribArray(uvAttributeLocation);
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.vertexAttribPointer(uvAttributeLocation, 2, gl.FLOAT, false, 16, 8);

    const colorAttributeLocation = gl.getAttribLocation(program, "a_color");
    gl.enableVertexAttribArray(colorAttributeLocation);
    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.vertexAttribPointer(colorAttributeLocation, 4, gl.UNSIGNED_BYTE, true, 0, 0);

    if (images.length > 0) {
        // 修正y轴坐标系的坐标,使图片不会上下颠倒。
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    }

    for (let j = 0; j < images.length; j++) {
        const image = images[j];
        const samplerName = `u_image${j}`;
        const u_image = gl.getUniformLocation(program, samplerName);
        gl.uniform1i(u_image, j);
        const texture = gl.createTexture();
        // 手动激活纹理单元
        gl.activeTexture(gl.TEXTURE0 + j);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    }

    // const vertexColorLocation = gl.getUniformLocation(program, "u_color");
    // gl.uniform4fv(vertexColorLocation, [Math.random(), Math.random(), Math.random(), 1]);

    // gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_BYTE, 0);
}

main();
