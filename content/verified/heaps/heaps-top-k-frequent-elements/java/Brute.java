import java.io.*;
import java.util.*;

public class Brute {
    static int[] solve(int[] nums, int k) {
        if (k < 1) return new int[0];
        TreeMap<Integer, Integer> c = new TreeMap<>();
        for (int x : nums) c.merge(x, 1, Integer::sum);
        List<Integer> keys = new ArrayList<>(c.keySet());
        keys.sort((a, b) -> {
            int ca = c.get(a), cb = c.get(b);
            if (ca != cb) return cb - ca;
            return a - b;
        });
        int m = Math.min(k, keys.size());
        int[] res = new int[m];
        for (int i = 0; i < m; i++) res[i] = keys.get(i);
        Arrays.sort(res);
        return res;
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
            String[] f = line.split(";", -1);
            out.append(format(solve(ints(f[0]), Integer.parseInt(f[1].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
