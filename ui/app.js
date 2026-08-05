const fileInput = document.getElementById("fileInput");
const uploadBtn = document.getElementById("uploadBtn");

const CHUNK_SIZE = 5 * 1024 * 1024;


uploadBtn.addEventListener("click", () => {

    const file = fileInput.files[0];
    // console.log(file)
    // fetch('http://localhost:4001/api/v1/uploads/start', {
    //     method: 'POST',
    //     headers: {
    //         'Content-Type': 'application/json'
    //     },
    //     body: JSON.stringify({
    //         name: file.name,
    //         size: file.size,
    //         type: file.type,
    //     })
    // }).then(async (data) => {
    //     data = await data.json();
    //     console.log(data)
    // })

    // const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
    // console.log(totalChunks);

    // for (let partNumber = 1; partNumber <= totalChunks; partNumber++) {

    //     const start = (partNumber - 1) * CHUNK_SIZE;
    //     const end = Math.min(start + CHUNK_SIZE, file.size);

    //     const chunk = file.slice(start, end);

    //     console.log({
    //         partNumber,
    //         start,
    //         end,
    //         size: chunk.size
    //     });
    // }

    // const chunkData = {
    //     uploadId: "32767.707dd231-5074-43ae-9ca1-7b2fdc4b94f0",
    //     key: "one-demo_video.mp4",
    //     partNumber: 1
    // }

    // fetch('http://localhost:4001/api/v1/uploads/presigned-url', {
    //     method: 'POST',
    //     headers: {
    //         'Content-Type': 'application/json'
    //     },
    //     body: JSON.stringify(chunkData)
    // }).then(async (data) => {
    //     data = await data.json();
    //     console.log(data)
    // })


    // const start = 0;
    // const end = Math.min(CHUNK_SIZE, file.size);

    // const chunk = file.slice(start, end);
    // const preSignedUrl = "https://ott-platform.h3s6.or6.idrivee2-75.com/one-demo_video.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=G6iE68yugl3JtEXHbW5d%2F20260805%2Fus-west-1%2Fs3%2Faws4_request&X-Amz-Date=20260805T130738Z&X-Amz-Expires=900&X-Amz-Signature=0d4bc135215acf40cf5e49303a00dce16a728bba66eae3057db1730b171e0a41&X-Amz-SignedHeaders=host&partNumber=1&uploadId=32767.707dd231-5074-43ae-9ca1-7b2fdc4b94f0&x-amz-checksum-crc32=AAAAAA%3D%3D&x-amz-sdk-checksum-algorithm=CRC32&x-id=UploadPart"
    // fetch(preSignedUrl, {
    //     method: "PUT",
    //     body: chunk
    // }).then(async (data) => {
    //     // data = await data.json();
    //     console.log(data)
    // })
});