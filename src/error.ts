export class FileError extends Error {
    constructor(
        message: string,
        public readonly fileName: string,
    ) {
        super(message);
    }

    toString() {
        return `${this.message}: ${this.fileName}`;
    }
}
