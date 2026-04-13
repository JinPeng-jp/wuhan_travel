-- 仅首页 Banner、景点封面等使用 OSS：在库里存完整 https 地址即可。
-- 用户头像仍走本地上传 /uploads/avatars/...，一般不必改 user.avatar 为 OSS。
-- 把下面占位符换成你的 OSS 或 CDN 上的真实 URL 后执行。

-- 1) Banner 单图 URL 较长时（若仍是 varchar(255)）：
-- ALTER TABLE `banner` MODIFY COLUMN `image_url` varchar(2000) NOT NULL;

-- 2) Banner 图（按 id 改，或自行写 UPDATE 条件）
-- UPDATE banner SET image_url = 'https://你的域名或Bucket公网/banner/banner-1.jpg' WHERE id = 1;

-- 3) 景点封面 cover_images 为逗号分隔的多图
-- UPDATE scenic_spot SET cover_images = 'https://xxx/oss/scenic/a.jpg,https://xxx/oss/scenic/b.jpg' WHERE id = 1;

-- 微信小程序后台需把图片域名加入「downloadFile 合法域名」。
