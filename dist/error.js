export class FileError extends Error {
    fileName;
    constructor(message, fileName) {
        super(message);
        this.fileName = fileName;
    }
    toString() {
        return `${this.message}: ${this.fileName}`;
    }
}
