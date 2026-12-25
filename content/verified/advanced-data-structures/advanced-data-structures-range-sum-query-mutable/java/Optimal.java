import java.io.*;
import java.util.*;

public class Optimal {
    static class NumArray {
        int n; int[] a, bit;
        NumArray(int[] nums) {
            n = nums.length; a = new int[n]; bit = new int[n + 1];
            for (int i = 0; i < n; i++) update(i, nums[i]);
        }
        void update(int idx, int val) {
            int d = val - a[idx]; a[idx] = val;
            for (int i = idx + 1; i <= n; i += i & -i) bit[i] += d;
        }
        int pref(int i) { int s = 0; for (; i > 0; i -= i & -i) s += bit[i]; return s; }
        int sumRange(int l, int r) {
            if (l > r) { int t = l; l = r; r = t; }
            return pref(r + 1) - pref(l);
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
            NumArray obj = new NumArray(ints(c[0]));
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "update": { obj.update(Integer.parseInt(t[1]), Integer.parseInt(t[2])); res.add("null"); break; }
                case "sumRange": { res.add(String.valueOf(obj.sumRange(Integer.parseInt(t[1]), Integer.parseInt(t[2])))); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
