const mammoth = require('mammoth');
const fs = require('fs');

mammoth.extractRawText({path: "software details.docx"})
    .then(function(result){
        fs.writeFileSync('docx_dump.txt', result.value);
        console.log("Extracted text, warnings:", result.messages);
    })
    .catch(console.error);
