import java.io.*;
import java.util.*;

public class Optimal {
    static int[] solve(int[] nums) {
        Integer c1 = null, c2 = null;
        int n1 = 0, n2 = 0;
        for (int x : nums) {
            if (c1 != null && x == c1) n1++;
            else if (c2 != null && x == c2) n2++;
            else if (n1 == 0) { c1 = x; n1 = 1; }
            else if (n2 == 0) { c2 = x; n2 = 1; }
            else { n1--; n2--; }
        }
        TreeSet<Integer> result = new TreeSet<>();
        for (Integer c : new Integer[]{c1, c2}) {
            if (c == null) continue;
            int count = 0;
            for (int y : nums) if (y == c) count++;
            if (3 * count > nums.length) result.add(c);
        }
        int[] out = new int[result.size()];
        int k = 0;
        for (int v : result) out[k++] = v;
        return out;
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
        while ((line = br.readLine()) != null) out.append(format(solve(ints(line.split(";", -1)[0])))).append('\n');
        System.out.print(out);
    }
}
