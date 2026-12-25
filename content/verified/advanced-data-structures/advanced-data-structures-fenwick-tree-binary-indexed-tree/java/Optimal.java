import java.io.*;
import java.util.*;

public class Optimal {
    static class FenwickTree {
        int n; int[] bit;
        FenwickTree(int n) { this.n = n; bit = new int[n + 1]; }
        void add(int idx, int d) { for (int i = idx + 1; i <= n; i += i & -i) bit[i] += d; }
        int prefixSum(int idx) { int s = 0; for (int i = idx + 1; i > 0; i -= i & -i) s += bit[i]; return s; }
        int rangeSum(int l, int r) {
            if (l > r) { int t = l; l = r; r = t; }
            return prefixSum(r) - (l > 0 ? prefixSum(l - 1) : 0);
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
            FenwickTree obj = new FenwickTree(Integer.parseInt(c[0]));
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "add": { obj.add(Integer.parseInt(t[1]), Integer.parseInt(t[2])); res.add("null"); break; }
                case "prefixSum": { res.add(String.valueOf(obj.prefixSum(Integer.parseInt(t[1])))); break; }
                case "rangeSum": { res.add(String.valueOf(obj.rangeSum(Integer.parseInt(t[1]), Integer.parseInt(t[2])))); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
