import java.io.*;
import java.util.*;

public class Optimal {
    static class SegmentTree {
        int n; int[] s, m;
        SegmentTree(int[] nums) {
            n = nums.length; s = new int[2 * n]; m = new int[2 * n];
            Arrays.fill(m, Integer.MIN_VALUE);
            for (int i = 0; i < n; i++) { s[n + i] = nums[i]; m[n + i] = nums[i]; }
            for (int i = n - 1; i > 0; i--) {
                s[i] = s[i << 1] + s[i << 1 | 1];
                m[i] = Math.max(m[i << 1], m[i << 1 | 1]);
            }
        }
        void update(int idx, int val) {
            int i = n + idx; s[i] = m[i] = val;
            for (i >>= 1; i > 0; i >>= 1) {
                s[i] = s[i << 1] + s[i << 1 | 1];
                m[i] = Math.max(m[i << 1], m[i << 1 | 1]);
            }
        }
        int rangeSum(int l, int r) {
            if (l > r) { int t = l; l = r; r = t; }
            int ans = 0;
            for (l += n, r += n; l <= r; l >>= 1, r >>= 1) {
                if ((l & 1) == 1) ans += s[l++];
                if ((r & 1) == 0) ans += s[r--];
            }
            return ans;
        }
        int rangeMax(int l, int r) {
            if (l > r) { int t = l; l = r; r = t; }
            int ans = Integer.MIN_VALUE;
            for (l += n, r += n; l <= r; l >>= 1, r >>= 1) {
                if ((l & 1) == 1) ans = Math.max(ans, m[l++]);
                if ((r & 1) == 0) ans = Math.max(ans, m[r--]);
            }
            return ans;
        }
    }
    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }
    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] els = line.split("\\|", -1);
            String[] c = els[0].split(" ");
            SegmentTree obj = new SegmentTree(ints(c[0]));
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "update": { obj.update(Integer.parseInt(t[1]), Integer.parseInt(t[2])); res.add("null"); break; }
                case "rangeSum": { res.add(String.valueOf(obj.rangeSum(Integer.parseInt(t[1]), Integer.parseInt(t[2])))); break; }
                case "rangeMax": { res.add(String.valueOf(obj.rangeMax(Integer.parseInt(t[1]), Integer.parseInt(t[2])))); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
