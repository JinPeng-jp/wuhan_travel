package com.travel.service.service.storage;

import com.aliyun.oss.OSS;
import com.aliyun.oss.OSSClientBuilder;
import com.aliyun.oss.model.ObjectMetadata;
import com.travel.service.config.AliyunOssProperties;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;

@Service
public class AliyunOssStorageService {

    private static final String BANNER_PREFIX = "figure/banner_";
    /** 景点图：第 1 张列表封面、第 2 张详情等；与 scenic_spot.id 绑定，任意景点通用 */
    private static final String SCENIC_IMAGE_PREFIX = "figure/scenic_";
    private static final String[] IMAGE_EXTENSIONS = {".jpg", ".png", ".webp"};

    @Autowired
    private AliyunOssProperties properties;

    public String bannerObjectKey(long bannerId, String extWithDot) {
        return BANNER_PREFIX + bannerId + normalizeExt(extWithDot);
    }

    public String bannerPublicUrl(long bannerId, String extWithDot) {
        return publicBase() + "/" + bannerObjectKey(bannerId, extWithDot);
    }

    public void uploadBanner(long bannerId, byte[] body, String extWithDot, String contentType) {
        uploadToPrefix(BANNER_PREFIX, bannerId, body, extWithDot, contentType);
    }

    /**
     * 对象键：figure/scenic_{景点id}_{1|2}.{jpg|png|webp}
     */
    public String scenicImageObjectKey(long scenicId, int slot, String extWithDot) {
        if (slot != 1 && slot != 2) {
            throw new IllegalArgumentException("景点图片序号只能为 1 或 2");
        }
        return SCENIC_IMAGE_PREFIX + scenicId + "_" + slot + normalizeExt(extWithDot);
    }

    public String scenicImagePublicUrl(long scenicId, int slot, String extWithDot) {
        return publicBase() + "/" + scenicImageObjectKey(scenicId, slot, extWithDot);
    }

    public void uploadScenicImage(long scenicId, int slot, byte[] body, String extWithDot, String contentType) {
        if (slot != 1 && slot != 2) {
            throw new IllegalArgumentException("景点图片序号只能为 1 或 2");
        }
        if (!properties.isEnabled()) {
            throw new IllegalArgumentException("未启用阿里云 OSS：请在配置中设置 aliyun.oss.enabled=true，并填写 access-key-id / access-key-secret");
        }
        if (properties.getAccessKeyId() == null || properties.getAccessKeyId().isBlank()
                || properties.getAccessKeySecret() == null || properties.getAccessKeySecret().isBlank()) {
            throw new IllegalArgumentException("未配置 OSS 访问密钥（aliyun.oss.access-key-id / access-key-secret）");
        }
        String ext = normalizeExt(extWithDot);
        String ep = properties.getEndpoint().trim();
        if (!ep.startsWith("http://") && !ep.startsWith("https://")) {
            ep = "https://" + ep;
        }
        String baseKey = SCENIC_IMAGE_PREFIX + scenicId + "_" + slot;
        OSS client = new OSSClientBuilder().build(ep, properties.getAccessKeyId(), properties.getAccessKeySecret());
        try {
            String bucket = properties.getBucket();
            for (String e : IMAGE_EXTENSIONS) {
                if (e.equals(ext)) {
                    continue;
                }
                String key = baseKey + e;
                try {
                    if (client.doesObjectExist(bucket, key)) {
                        client.deleteObject(bucket, key);
                    }
                } catch (Exception ignored) {
                }
            }
            String key = baseKey + ext;
            ObjectMetadata meta = new ObjectMetadata();
            meta.setContentLength(body.length);
            meta.setContentType(contentType);
            client.putObject(bucket, key, new ByteArrayInputStream(body), meta);
        } finally {
            client.shutdown();
        }
    }

    private String publicBase() {
        return properties.getPublicBaseUrl().replaceAll("/+$", "");
    }

    private void uploadToPrefix(String prefix, long id, byte[] body, String extWithDot, String contentType) {
        if (!properties.isEnabled()) {
            throw new IllegalArgumentException("未启用阿里云 OSS：请在配置中设置 aliyun.oss.enabled=true，并填写 access-key-id / access-key-secret");
        }
        if (properties.getAccessKeyId() == null || properties.getAccessKeyId().isBlank()
                || properties.getAccessKeySecret() == null || properties.getAccessKeySecret().isBlank()) {
            throw new IllegalArgumentException("未配置 OSS 访问密钥（aliyun.oss.access-key-id / access-key-secret）");
        }
        String ext = normalizeExt(extWithDot);
        String ep = properties.getEndpoint().trim();
        if (!ep.startsWith("http://") && !ep.startsWith("https://")) {
            ep = "https://" + ep;
        }
        OSS client = new OSSClientBuilder().build(ep, properties.getAccessKeyId(), properties.getAccessKeySecret());
        try {
            deleteOtherSamePrefixObjects(client, prefix, id, ext);
            String key = prefix + id + ext;
            ObjectMetadata meta = new ObjectMetadata();
            meta.setContentLength(body.length);
            meta.setContentType(contentType);
            client.putObject(properties.getBucket(), key, new ByteArrayInputStream(body), meta);
        } finally {
            client.shutdown();
        }
    }

    private void deleteOtherSamePrefixObjects(OSS client, String prefix, long id, String keepExt) {
        String bucket = properties.getBucket();
        for (String ext : IMAGE_EXTENSIONS) {
            if (ext.equals(keepExt)) {
                continue;
            }
            String key = prefix + id + ext;
            try {
                if (client.doesObjectExist(bucket, key)) {
                    client.deleteObject(bucket, key);
                }
            } catch (Exception ignored) {
            }
        }
    }

    private static String normalizeExt(String extWithDot) {
        String e = extWithDot.trim().toLowerCase();
        if (!e.startsWith(".")) {
            e = "." + e;
        }
        if (e.equals(".jpeg")) {
            e = ".jpg";
        }
        if (!e.equals(".jpg") && !e.equals(".png") && !e.equals(".webp")) {
            throw new IllegalArgumentException("不支持的图片后缀：" + extWithDot);
        }
        return e;
    }
}
