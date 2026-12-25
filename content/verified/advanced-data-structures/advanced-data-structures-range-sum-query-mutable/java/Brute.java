import java.io.*;
import java.util.*;

public class Brute {
    static class NumArray {
        int[] a;
        NumArray(int[] nums) { a = nums.clone(); }
        void update(int i, int v) { a[i] = v; }
        int sumRange(int l, int r) {
            if (l > r) { int t = l; l = r; r = t; }
            int s = 0; for (int i = l; i <= r; i++) s += a[i]; return s;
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
