import axios from 'axios';
import FormData from 'form-data';
import { fileTypeFromBuffer } from 'file-type';

/**
 * Upload buffer to tmpfiles.org
 */
export const uploadFile = async (buffer) => {
    try {
        const { ext, mime } = await fileTypeFromBuffer(buffer);
        const form = new FormData();
        form.append('file', buffer, { filename: `file.${ext}`, contentType: mime });

        const res = await axios.post('https://tmpfiles.org/api/v1/upload', form, {
            headers: form.getHeaders()
        });

        const url = res.data.data.url;
        return url.replace('https://tmpfiles.org/', 'https://tmpfiles.org/dl/').replace('http://tmpfiles.org/', 'https://tmpfiles.org/dl/');
    } catch (e) {
        console.error('[TMPFILES ERROR]', e);
        throw new Error('Gagal mengupload file ke tmpfiles.');
    }
};

/**
 * Upload buffer to qu.ax (Alternative for AI APIs)
 */
export const uploadQuax = async (buffer) => {
    try {
        const type = await fileTypeFromBuffer(buffer);
        const formData = new FormData();
        formData.append('files[]', buffer, { filename: `file.${type.ext}`, contentType: type.mime });

        const res = await axios.post('https://qu.ax/upload.php', formData, {
            headers: formData.getHeaders()
        });

        if (res.data && res.data.success && res.data.files[0]) {
            return res.data.files[0].url;
        }
        throw new Error('Upload to qu.ax failed');
    } catch (e) {
        console.error('[QUAX ERROR]', e);
        throw new Error('Gagal mengupload file ke qu.ax.');
    }
};
