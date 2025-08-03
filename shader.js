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

    void main(){
        gl_Position = vec4(a_position,0.0,1.0);
    }
    `;

    /** 顶点着色器 */
    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexSource);

    /** 三角形坐标点 */
    const position = [0, 0, 0, 0.5, 0.7, 0];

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
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(position), gl.STATIC_DRAW);

    /** 片元着色器文本 */
    const fragmentScoure = `
    precision mediump float;

    void main (){
        gl_FragColor = vec4(1.0, 0.0, 0.5, 1.0);}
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
    gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
}

main();
